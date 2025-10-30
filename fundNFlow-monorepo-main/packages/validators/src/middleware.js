const Joi = require('joi');
const { ValidationError } = require('@fundnflow/errors');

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
      return next(new ValidationError('No file uploaded'));
    }

    const file = req.file || (req.files && req.files[0]);
    if (!file) {
      return next(new ValidationError('Invalid file upload'));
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

module.exports = {
  validate,
  validateQuery,
  validateParams,
  validateFileUpload
};
