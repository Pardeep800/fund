const Joi = require("joi");
const { ValidationError } = require("@fundnflow/errors");

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      throw new ValidationError(error.details[0].message, error.details);
    }
    next();
  };
};

const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.query);
    if (error) {
      throw new ValidationError(error.details[0].message, error.details);
    }
    next();
  };
};

const validateParams = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.params);
    if (error) {
      throw new ValidationError(error.details[0].message, error.details);
    }
    next();
  };
};

const validateFileUpload = (options = {}) => {
  return (req, res, next) => {
    if (!req.file && !req.files) {
      return next(new ValidationError("No file uploaded"));
    }

    const file = req.file || (req.files && req.files[0]);
    if (!file) {
      return next(new ValidationError("Invalid file upload"));
    }

    if (options.maxSize && file.size > options.maxSize) {
      return next(new ValidationError(`File size exceeds limit of ${options.maxSize} bytes`));
    }

    if (options.allowedTypes && !options.allowedTypes.includes(file.mimetype)) {
      return next(new ValidationError(`File type ${file.mimetype} not allowed`));
    }

    next();
  };
};

const parseFormJsonFields = (fields) => {
  return (req, res, next) => {
    try {
      fields.forEach(field => {
        if (req.body[field] && typeof req.body[field] === 'string') {
          req.body[field] = JSON.parse(req.body[field]);
        }
      });
      next();
    } catch (error) {
      next(new ValidationError(`Invalid JSON in field: ${error.message}`));
    }
  };
};

module.exports = {
  validate,
  validateQuery,
  validateParams,
  validateFileUpload,
  parseFormJsonFields,
};
