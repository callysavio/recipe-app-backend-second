import express from "express";
import { verifyOtp } from "../controllers/auth/verifyOtp.js";

// configure exress route
const router = express.Router();

router.post("/verify-otp", verifyOtp);

export default router;
