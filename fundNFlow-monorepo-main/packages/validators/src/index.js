const { validate, validateQuery, validateParams, validateFileUpload } = require('./middleware');
const { commonSchemas, documentSchemas, authSchemas, projectSchemas } = require('./schemas');

module.exports = {
  validate,
  validateQuery,
  validateParams,
  validateFileUpload,
  schemas: {
    commonSchemas,
    documentSchemas,
    authSchemas,
    projectSchemas
  }
};
