const { app, initializeConnections } = require('./app');
const Logger = require("@fundnflow/logger");
const dotenv = require('dotenv');

dotenv.config();

const logger = new Logger("api-gateway");
const PORT = process.env.API_GATEWAY_PORT || 5000;

async function startServer() {
  try {
    // Start server immediately to keep health endpoint responsive
    app.listen(PORT, () => {
      logger.info(`🚀 API Gateway running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || "development"}`);
    });

    // Initialize connections in background; log errors but don't crash server
    initializeConnections().catch((err) => {
      logger.warn("Background connection initialization failed:", err?.message || err);
    });
  } catch (error) {
    logger.error("Failed to start API Gateway:", error);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}
