const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const dotenv = require("dotenv");

const Logger = require("@fundnflow/logger");
const { errorHandler } = require("@fundnflow/errors");
const { mongodb, redis } = require("@fundnflow/database");
const { setupProxyMiddleware } = require("./proxy/router");

dotenv.config();

const app = express();
const logger = new Logger("api-gateway");

app.set("trust proxy", 1);

// Ultra-fast health before any heavy middleware
app.get("/health", (req, res) => {
    res.json({
        success: true,
        service: "api-gateway",
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});

app.use(helmet());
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
        // Skip logging health to reduce noise and response delay in some clients
        skip: (req) => req.path === "/health",
    })
);



setupProxyMiddleware(app);

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "FundNflow API Gateway",
        version: "1.0.0",
        timestamp: new Date().toISOString(),
    });
});

app.use("*", (req, res) => {
    res.status(404).json({
        success: false,
        error: {
            message: "Route not found for API Gateway",
            code: "ROUTE_NOT_FOUND",
            path: req.originalUrl,
        },
    });
});

app.use(errorHandler);

async function initializeConnections() {
    try {
        if (process.env.MONGODB_URI) {
            await mongodb.connect(process.env.MONGODB_URI);
        }

        if (process.env.REDIS_URI) {
            try {
                await redis.connect(process.env.REDIS_URI);
                logger.info("Redis connected successfully");
            } catch (error) {
                logger.warn("Redis connection failed, continuing without Redis:", error.message);
            }
        }
    } catch (error) {
        logger.error("Failed to initialize database connections:", error);
    }
}

process.on("SIGTERM", async () => {
    logger.info("SIGTERM received, shutting down gracefully");
    await mongodb.disconnect();
    await redis.disconnect();
    process.exit(0);
});

process.on("SIGINT", async () => {
    logger.info("SIGINT received, shutting down gracefully");
    await mongodb.disconnect();
    await redis.disconnect();
    process.exit(0);
});

module.exports = { app, initializeConnections };
