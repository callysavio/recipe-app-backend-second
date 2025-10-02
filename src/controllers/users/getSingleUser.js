import User from "../../models/users/user.js";
import httpStatus from "http-status";
import { decrypt } from "../../utils/crypto.js";

export const getSingleUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(httpStatus.BAD_REQUEST).json({
        status: "Error",
        message: "Please provide a valid id",
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(httpStatus.NOT_FOUND).json({
        status: "Error",
        message: "User not found!",
      });
    }

    let decryptedUsername;
    try {
      decryptedUsername = decrypt(user.username);
    } catch (err) {
      return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
        status: "Error",
        message: "Failed to decrypt username",
        error: err.message,
      });
    }

    return res.status(httpStatus.OK).json({
      status: "Success",
      message: "User details retrieved successfully!",
      userDetails: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: decryptedUsername, // plain string
        role: user.role,
      },
    });
  } catch (e) {
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      status: "Error",
      message: e.message,
    });
  }
};
