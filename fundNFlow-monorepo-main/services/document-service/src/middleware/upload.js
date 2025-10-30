const multer = require("multer");
const path = require("path");
const { helpers, constants } = require("@fundnflow/utils");
const { FileUploadError } = require("@fundnflow/errors");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    ...constants.FILE_UPLOAD_LIMITS.ALLOWED_IMAGE_TYPES,
    ...constants.FILE_UPLOAD_LIMITS.ALLOWED_DOCUMENT_TYPES,
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new FileUploadError(`File type ${file.mimetype} not allowed`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: constants.FILE_UPLOAD_LIMITS.MAX_FILE_SIZE,
    files: 10,
  },
});

const uploadSingle = (fieldName = "file") => {
  return upload.single(fieldName);
};

const uploadMultiple = (fieldName = "files", maxCount = 10) => {
  return upload.array(fieldName, maxCount);
};

const uploadFields = (fields) => {
  return upload.fields(fields);
};

module.exports = {
  uploadSingle,
  uploadMultiple,
  uploadFields,
  upload,
};
