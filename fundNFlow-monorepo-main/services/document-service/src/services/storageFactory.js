const Logger = require("@fundnflow/logger");
const LocalStorageService = require("./localStorageService");
const AzureBlobStorageService = require("./azureBlobStorageService");

const logger = new Logger("storage-factory");

class StorageFactory {
  constructor() {
    this.storageType = process.env.STORAGE_TYPE || "local";
    this.storageService = null;
  }

  getStorageService() {
    if (!this.storageService) {
      // If storage type is azure but connection string is missing, fall back to local
      if (this.storageType === "azure" && !process.env.AZURE_STORAGE_CONNECTION_STRING) {
        logger.warn("Azure storage selected but connection string missing, falling back to local storage");
        this.storageType = "local";
      }

      switch (this.storageType) {
        case "azure":
          this.storageService = new AzureBlobStorageService();
          break;
        case "local":
        default:
          this.storageService = new LocalStorageService();
          break;
      }

      logger.info(`Storage service initialized: ${this.storageType}`);
    }

    return this.storageService;
  }

  setStorageType(type) {
    this.storageType = type;
    this.storageService = null;
  }
}

module.exports = new StorageFactory();
