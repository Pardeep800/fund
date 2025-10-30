const fs = require("fs");
const path = require("path");
const Logger = require("@fundnflow/logger");
const { helpers } = require("@fundnflow/utils");

const logger = new Logger("local-storage-service");

class LocalStorageService {
  constructor() {
    this.basePath = process.env.LOCAL_STORAGE_PATH || "./uploads";
    this.ensureBaseDirectory();
  }

  ensureBaseDirectory() {
    helpers.ensureDirectoryExists(this.basePath);
  }

  async uploadFile(file, options = {}) {
    try {
      const folderPath = path.join(
        this.basePath,
        "uploads"
      );

      helpers.ensureDirectoryExists(folderPath);

      const filename = helpers.sanitizeFilename(file.originalname);
      const filePath = path.join(folderPath, filename);

      await fs.promises.writeFile(filePath, file.buffer);

      const url = `/uploads/${filename}`;

      logger.info("File uploaded to local storage", {
        filename,
        filePath,
        url,
      });

      return {
        path: filePath,
        url,
        filename,
      };
    } catch (error) {
      logger.error("Local storage upload failed", { error: error.message });
      throw error;
    }
  }

  async downloadFile(filePath) {
    try {
      if (!fs.existsSync(filePath)) {
        throw new Error("File not found");
      }

      return fs.createReadStream(filePath);
    } catch (error) {
      logger.error("Local storage download failed", { error: error.message });
      throw error;
    }
  }

  async deleteFile(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath);
        logger.info("File deleted from local storage", { filePath });
      }
    } catch (error) {
      logger.error("Local storage delete failed", { error: error.message });
      throw error;
    }
  }

  async getFileMetadata(filePath) {
    try {
      const stats = await fs.promises.stat(filePath);
      return {
        size: stats.size,
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime,
      };
    } catch (error) {
      logger.error("Get file metadata failed", { error: error.message });
      throw error;
    }
  }
}

module.exports = LocalStorageService;
