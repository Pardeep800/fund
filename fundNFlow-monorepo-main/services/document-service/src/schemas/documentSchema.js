const Joi = require("joi");

const documentIdSchema = Joi.object({
  documentId: Joi.string().required(),
});

const uploadDocumentSchema = Joi.object({
  filename: Joi.string().optional(),
  originalName: Joi.string().optional(),
  mimeType: Joi.string().optional(),
  size: Joi.number().positive().optional(),
  uploadedBy: Joi.string().required(),
  commentText: Joi.string().optional(),
});

const updateDocumentSchema = Joi.object({
  filename: Joi.string().optional(),
  commentText: Joi.string().optional(),
  category: Joi.string().optional(),
  status: Joi.string()
    .valid("uploaded", "processing", "processed", "verified", "rejected", "archived", "deleted")
    .optional(),
});

const getDocumentsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  status: Joi.string().optional(),
  uploadedBy: Joi.string().optional(),
});

const getArchivedDocumentsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

module.exports = {
  documentIdSchema,
  uploadDocumentSchema,
  updateDocumentSchema,
  getDocumentsSchema,
  getArchivedDocumentsSchema,
};
