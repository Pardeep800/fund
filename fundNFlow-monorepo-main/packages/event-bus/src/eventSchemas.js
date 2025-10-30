const Joi = require('joi');

const EventSchemas = {
  DOCUMENT_UPLOADED: Joi.object({
    documentId: Joi.string().required(),
    filename: Joi.string().required(),
    uploadedBy: Joi.string().required(),
    projectId: Joi.string().optional(),
    organizationId: Joi.string().optional(),
    mimeType: Joi.string().required(),
    size: Joi.number().required()
  }),

  DOCUMENT_PROCESSED: Joi.object({
    documentId: Joi.string().required(),
    status: Joi.string().valid('processed', 'failed').required(),
    processingResults: Joi.object().optional(),
    error: Joi.string().optional()
  }),

  DOCUMENT_DELETED: Joi.object({
    documentId: Joi.string().required(),
    deletedBy: Joi.string().required(),
    reason: Joi.string().optional()
  }),

  USER_CREATED: Joi.object({
    userId: Joi.string().required(),
    email: Joi.string().email().required(),
    organizationId: Joi.string().optional()
  }),

  PROJECT_CREATED: Joi.object({
    projectId: Joi.string().required(),
    name: Joi.string().required(),
    organizationId: Joi.string().required(),
    createdBy: Joi.string().required()
  })
};

module.exports = EventSchemas;
