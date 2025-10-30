const rateLimit = require("express-rate-limit");
const Logger = require("@fundnflow/logger");

const logger = new Logger("rate-limiter");

const createRateLimiter = (options = {}) => {
  const defaultOptions = {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
      error: "Too many requests from this IP, please try again later.",
    },
    standardHeaders: true,
    legacyHeaders: false,
    ...options,
  };

  return rateLimit(defaultOptions);
};

const uploadRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // limit each IP to 10 uploads per minute
  message: {
    error: "Too many uploads from this IP, please try again later.",
  },
});

const downloadRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 50, // limit each IP to 50 downloads per minute
  message: {
    error: "Too many downloads from this IP, please try again later.",
  },
});

const generalRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per 15 minutes
});

module.exports = {
  createRateLimiter,
  uploadRateLimiter,
  downloadRateLimiter,
  generalRateLimiter,
};
