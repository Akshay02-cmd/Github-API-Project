import cors from "cors";
import config from "../config/config.js";

/**
 * CORS Configuration
 */
const corsOptions = {
  // Allow requests from specified origins
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);

    // In development, allow all origins
    if (config.server.environment === "development") {
      return callback(null, true);
    }

    // In production, whitelist specific domains
    const whitelist = process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(",")
      : ["http://localhost:3000"];

    if (whitelist.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },

  // Allowed HTTP methods
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],

  // Allowed headers
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
    "Origin",
  ],
  // Exposed headers
  exposedHeaders: [
    "RateLimit-Limit",
    "RateLimit-Remaining",
    "RateLimit-Reset",
    "Retry-After",
  ],
  // Allow credentials
  credentials: true,
  // Cache preflight request
  maxAge: 86400, // 24 hours
  // Pass preflight to route handlers
  preflightContinue: false,
  // Success status code for preflight
  optionsSuccessStatus: 204,
};

export const corsMiddleware = cors(corsOptions);
