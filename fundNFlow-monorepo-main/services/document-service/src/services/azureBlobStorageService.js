const { BlobServiceClient } = require("@azure/storage-blob");
const Logger = require("@fundnflow/logger");
const { helpers } = require("@fundnflow/utils");

const logger = new Logger("azure-blob-storage-service");

class AzureBlobStorageService {
  constructor() {
    this.connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
    this.containerName = process.env.AZURE_STORAGE_CONTAINER || "documents";
    this.blobServiceClient = null;
    this.containerClient = null;

    if (this.connectionString) {
      this.initialize();
    }
  }

  async initialize() {
    try {
      this.blobServiceClient = BlobServiceClient.fromConnectionString(
        this.connectionString
      );
      this.containerClient = this.blobServiceClient.getContainerClient(
        this.containerName
      );

      // Create the container if it doesn't exist. For private containers,
      // omit the public access option. Valid values are "container" or "blob".
      await this.containerClient.createIfNotExists();

      logger.info("Azure Blob Storage initialized successfully");
    } catch (error) {
      logger.error("Azure Blob Storage initialization failed", {
        error: error.message,
      });
      throw error;
    }
  }

  async uploadFile(file, options = {}) {
    try {
      if (!this.containerClient) {
        await this.initialize();
      }

      // Validate file object
      if (!file || !file.originalname) {
        throw new Error("File object is invalid or missing originalname property");
      }

      const blobName = `${helpers.sanitizeFilename(file.originalname)}`;

      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);

      const uploadOptions = {
        blobHTTPHeaders: {
          blobContentType: file.mimetype,
        },
        metadata: {
          originalName: file.originalname,
          uploadedAt: new Date().toISOString(),

        },
      };

      await blockBlobClient.upload(file.buffer, file.size, uploadOptions);

      const url = blockBlobClient.url;

      logger.info("File uploaded to Azure Blob Storage", {
        blobName,
        url,
      });

      return {
        path: blobName,
        url,
        filename: file.originalname,
      };
    } catch (error) {
      logger.error("Azure Blob Storage upload failed", {
        error: error.message,
      });
      throw error;
    }
  }

  async downloadFile(blobName) {
    try {
      if (!this.containerClient) {
        await this.initialize();
      }

      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
      const downloadResponse = await blockBlobClient.download();

      return downloadResponse.readableStreamBody;
    } catch (error) {
      logger.error("Azure Blob Storage download failed", {
        error: error.message,
      });
      throw error;
    }
  }

  async deleteFile(blobName) {
    try {
      if (!this.containerClient) {
        await this.initialize();
      }

      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
      await blockBlobClient.delete();

      logger.info("File deleted from Azure Blob Storage", { blobName });
    } catch (error) {
      logger.error("Azure Blob Storage delete failed", {
        error: error.message,
      });
      throw error;
    }
  }

  async getFileMetadata(blobName) {
    try {
      if (!this.containerClient) {
        await this.initialize();
      }

      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
      const properties = await blockBlobClient.getProperties();

      return {
        size: properties.contentLength,
        createdAt: properties.createdOn,
        modifiedAt: properties.lastModified,
        contentType: properties.contentType,
        metadata: properties.metadata,
      };
    } catch (error) {
      logger.error("Get file metadata failed", { error: error.message });
      throw error;
    }
  }
}

module.exports = AzureBlobStorageService;
