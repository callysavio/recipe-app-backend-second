import rateLimit from "express-rate-limit";
import httpStatus from "http-status";

const windowMinutes = parseInt(process.env.RATE_LIMIT_WINDOW || "15", 10); // default 15
const maxRequests = parseInt(process.env.RATE_LIMIT_MAX || "100", 10); // default 100

const apiLimiter = rateLimit({
  windowMs: windowMinutes * 60 * 1000, // convert minutes → ms
  max: maxRequests,
  message: {
    status: httpStatus.TOO_MANY_REQUESTS,
    message: "Too many requests, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false, 
});

export { apiLimiter };
