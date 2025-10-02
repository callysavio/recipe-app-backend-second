import OtpToken from "../../models/otp/otpToken.js";
import User from "../../models/users/user.js";
import bcrypt from "bcrypt";
import httpStatus from "http-status";
import { jwtToken } from "../../utils/generateToken.js";
import jwt from "jsonwebtoken";

const verifyOtp = async (req, res) => {
  try {
    // 1. Extract and validate the temporary token from the Authorization header.
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        message:
          "Authorization header with 'Bearer' token is missing or invalid.",
      });
    }

    const token = authHeader.split(" ")[1];
    let payload;

    try {
      // 2. Verify the token using the secret and check the payload type.
      payload = jwt.verify(token, process.env.JWT_SECRET);
      if (payload.type !== "otp") {
        throw new Error("Invalid token type");
      }
    } catch (err) {
      // Catches both JWT verification errors and the custom token type error.
      return res.status(httpStatus.UNAUTHORIZED).json({
        message: "Invalid or expired temp token.",
      });
    }

    const { sub: userId } = payload;
    const { otp } = req.body;
    if (!otp) {
      return res.status(httpStatus.BAD_REQUEST).json({
        message: "OTP is required.",
      });
    }

    // 3. Find the most recent, unused OTP document for the user.
    const otpDoc = await OtpToken.findOne({ userId, used: false }).sort({
      createdAt: -1,
    });
    if (!otpDoc) {
      return res.status(httpStatus.BAD_REQUEST).json({
        message: "No active OTP found. Please request a new one.",
      });
    }

    // 4. Check if the OTP itself has expired.
    if (otpDoc.expiresAt < otp.createdAt) {
      otpDoc.used = true;
      await otpDoc.save();
      return res.status(httpStatus.BAD_REQUEST).json({
        message: "OTP has expired.",
      });
    }

    // 5. Compare the provided OTP with the stored hash.
    const match = await bcrypt.compare(otp, otpDoc.otpHash);
    if (!match) {
      // Increment attempt count and disable OTP after 5 failed tries.
      otpDoc.attempts += 1;
      if (otpDoc.attempts >= 5) {
        otpDoc.used = true;
      }
      await otpDoc.save();
      return res.status(httpStatus.UNAUTHORIZED).json({
        message: "Invalid OTP.",
      });
    }

    // 6. Success: mark the OTP as used and issue a final authentication token.
    otpDoc.used = true;
    await otpDoc.save();

    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res
        .status(httpStatus.NOT_FOUND)
        .json({ message: "User not found." });
    }

    const finalToken = jwtToken(user._id, user.email, user.role);

    return res.status(httpStatus.OK).json({
      status: "success",
      message: "OTP successfully verified.",
      user,
      token: finalToken,
    });
  } catch (err) {
    // Catch-all for unexpected errors, preventing sensitive information leaks.
    console.error("OTP verification error:", err);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      status: "Error",
      message: "An internal server error occurred.",
    });
  }
};

export { verifyOtp };
