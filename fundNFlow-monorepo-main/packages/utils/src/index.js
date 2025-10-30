const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const helpers = {
  generateId: () => uuidv4(),
  
  generateHash: (data) => {
    return crypto.createHash('sha256').update(data).digest('hex');
  },

  sanitizeFilename: (filename) => {
    return filename.replace(/[^a-zA-Z0-9.-]/g, '_');
  },

  formatFileSize: (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  ensureDirectoryExists: (dirPath) => {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  },

  getFileExtension: (filename) => {
    return path.extname(filename).toLowerCase();
  },

  isImageFile: (mimeType) => {
    return mimeType.startsWith('image/');
  },

  isPdfFile: (mimeType) => {
    return mimeType === 'application/pdf';
  },

  isDocumentFile: (mimeType) => {
    const documentTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'text/csv'
    ];
    return documentTypes.includes(mimeType);
  }
};

const response = {
  success: (data = null, message = 'Success') => ({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  }),

  error: (message = 'Error', statusCode = 500, details = null) => ({
    success: false,
    message,
    statusCode,
    details,
    timestamp: new Date().toISOString()
  }),

  paginated: (data, page, limit, total) => ({
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    },
    timestamp: new Date().toISOString()
  })
};

const constants = {
  FILE_UPLOAD_LIMITS: {
    MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    ALLOWED_DOCUMENT_TYPES: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'text/csv'
    ]
  },

  STORAGE_TYPES: {
    LOCAL: 'local',
    AZURE: 'azure',
    AWS: 'aws'
  },

  DOCUMENT_STATUS: {
    UPLOADED: 'uploaded',
    PROCESSING: 'processing',
    PROCESSED: 'processed',
    VERIFIED: 'verified',
    REJECTED: 'rejected',
    ARCHIVED: 'archived',
    DELETED: 'deleted'
  },

  ACCESS_LEVELS: {
    PUBLIC: 'public',
    PRIVATE: 'private',
    RESTRICTED: 'restricted',
    CONFIDENTIAL: 'confidential'
  }
};

module.exports = {
  helpers,
  response,
  constants
};
