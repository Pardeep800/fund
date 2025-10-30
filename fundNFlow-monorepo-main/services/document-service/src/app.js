const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const dotenv = require("dotenv");
// const path = require("path");

const Logger = require("@fundnflow/logger");
const { errorHandler } = require("@fundnflow/errors");
const { mongodb, redis } = require("@fundnflow/database");
const { ServiceSetup } = require("@fundnflow/event-bus");

const documentRoutes = require("./routes/documents");

dotenv.config();

const app = express();
const logger = new Logger("document-service");

app.set("trust proxy", true);

app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false,
}));
app.use(compression());
app.use(
  cors({
    origin: "*",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "Accept",
      "Origin",
      "X-File-Name",
      "Cache-Control",
      "Referer",
      "User-Agent",
      "sec-ch-ua",
      "sec-ch-ua-mobile",
      "sec-ch-ua-platform",
      "sec-fetch-dest",
      "sec-fetch-mode",
      "sec-fetch-site"
    ],
    exposedHeaders: ["Content-Disposition"],
    preflightContinue: false,
    optionsSuccessStatus: 200
  })
);

// Handle preflight requests
app.options('*', cors());
app.use(
  morgan("combined", {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  })
);
app.use(express.json({ limit: process.env.EXPRESS_JSON_LIMIT || "50mb" }));
app.use(express.urlencoded({ extended: true, limit: process.env.EXPRESS_URLENCODED_LIMIT || "50mb" }));

app.get("/health", (req, res) => {
  res.json({
    success: true,
    service: "document-service",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: {
      mongodb: mongodb.isConnected ? mongodb.isConnected() : false,
      redis: redis.isConnected ? redis.isConnected() : false,
    },
  });
});

// app.get("/", (req, res) => {
//   res.json({
//     success: true,
//     message: "FundNflow Document Service",
//     version: "1.0.0",
//     timestamp: new Date().toISOString(),
//   });
// });

app.use("/", documentRoutes);

app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: "Route not found",
      code: "ROUTE_NOT_FOUND",
    },
  });
});

app.use(errorHandler);

async function initializeConnections() {
  try {
    if (process.env.MONGODB_URI) {
      try {
        await mongodb.connect(process.env.MONGODB_URI);
        logger.info("MongoDB connected successfully");
      } catch (error) {
        logger.warn("MongoDB connection failed, continuing without MongoDB:", error.message);
      }
    }

    if (process.env.REDIS_URI) {
      try {
        await redis.connect(process.env.REDIS_URI);
        logger.info("Redis connected successfully");

        const serviceSetup = new ServiceSetup();
        await serviceSetup.initialize(process.env.REDIS_URI, {
          services: {
            auth: {
              baseUrl: process.env.AUTH_SERVICE_URL || "http://auth-service:5001",
            },
            notification: {
              baseUrl: process.env.NOTIFICATION_SERVICE_URL || "http://notification-service:5007",
            },
          },
        });
        logger.info("Event bus service setup completed");
      } catch (error) {
        logger.warn("Redis connection failed, continuing without Redis:", error.message);
      }
    }

    logger.info("Database connections and services initialized successfully");
  } catch (error) {
    logger.error("Failed to initialize database connections:", error);
    // Don't throw error, let the service start anyway
  }
}

const gracefulShutdown = async (signal) => {
  logger.info(`${signal} received, shutting down gracefully`);
  try {
    await mongodb.disconnect();
    await redis.disconnect();
    logger.info("Database connections closed");
    process.exit(0);
  } catch (error) {
    logger.error("Error during shutdown:", error);
    process.exit(1);
  }
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

module.exports = { app, initializeConnections };
