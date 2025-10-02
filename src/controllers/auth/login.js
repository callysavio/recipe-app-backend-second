import User from "../../models/users/user.js";
import { loginSchema } from "../../validators/authValidator.js";
import bcrypt from "bcrypt";
import httpStatus from "http-status";
import { createAndSaveOtp } from "../../utils/otp.js";
import { sendOtpEmail } from "../../utils/email.js";
import jwt from "jsonwebtoken";

const login = async (req, res) => {
  try {
    const { error } = loginSchema.validate(req.body);
    if (error) {
      return res.status(httpStatus.BAD_REQUEST).json({
        status: "Validation Error",
        message: error.details[0].message,
      });
    }

    const { email, password } = req.body;
    const userExist = await User.findOne({ email });

    if (!userExist) {
      return res.status(httpStatus.NOT_FOUND).json({
        status: "login error",
        message: "No record found",
      });
    }

    const isConfirmed = await ComparePassword(password, userExist.password);
    if (!isConfirmed) {
      return res.status(httpStatus.BAD_REQUEST).json({
        status: "error",
        message: "Credential not correct",
      });
    }

    const { otp } = await createAndSaveOtp(
      userExist._id,
      Number(process.env.OTP_EXPIRE_MINUTES || 10)
    );

    // send otp via email
    try {
      await sendOtpEmail(userExist.email, otp);
    } catch (mailError) {
      console.log(mailError.message);
      return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
        status: "error",
        message: "Failed to send OTP Email. Please try again later.",
      });
    }

    // create a short-lived temp token to identify this OTP session
    const tempToken = jwt.sign(
      { sub: userExist._id.toString(), type: "otp" },
      process.env.JWT_SECRET,
      { expiresIn: "15m" } // short lived
    );

    return res.status(httpStatus.OK).json({
      status: "success",
      message: "OTP sent to registered successfully",
      tempToken: tempToken,
    });
  } catch (error) {
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      status: "Error",
      message: error.message,
    });
  }
};

async function ComparePassword(plainPassword, hashedPassword) {
  return bcrypt.compare(plainPassword, hashedPassword);
}

export { login };
