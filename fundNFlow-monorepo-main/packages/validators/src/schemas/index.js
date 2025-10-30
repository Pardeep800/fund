const Joi = require('joi');

const commonSchemas = {
  id: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10)
  })
};

const documentSchemas = {
  uploadDocument: Joi.object({
    filename: Joi.string().required(),
    originalName: Joi.string().required(),
    mimeType: Joi.string().required(),
    size: Joi.number().positive().required(),
    uploadedBy: Joi.string().required(),
    projectId: Joi.string().optional(),
    organizationId: Joi.string().optional(),
    category: Joi.string().default('general'),
    subFolder: Joi.string().default('Upload')
  }),

  updateDocument: Joi.object({
    filename: Joi.string().optional(),
    commentText: Joi.string().optional(),
    category: Joi.string().optional(),
    status: Joi.string().valid('uploaded', 'processing', 'processed', 'verified', 'rejected', 'archived', 'deleted').optional()
  }),

  getDocuments: Joi.object({
    projectId: Joi.string().optional(),
    organizationId: Joi.string().optional(),
    category: Joi.string().optional(),
    status: Joi.string().optional(),
    uploadedBy: Joi.string().optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10)
  })
};

const authSchemas = {
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  register: Joi.object({
    email: Joi.string().email().required(),

  }),

  refreshToken: Joi.object({
    refreshToken: Joi.string().required()
  }),

  fundRegister: Joi.object({
    businessName: Joi.string().required(),
    email: Joi.string().email().required(),
    mobile: Joi.string().pattern(/^[6-9]\d{9}$/).required(),
    pan: Joi.string().allow('', null).empty('').optional(),
    gstin: Joi.string().allow('', null).empty('').optional(),
    verificationToken: Joi.string().required()
  }),

  fundLogin: Joi.object({
    email: Joi.string().email().required(),
  }),

  sendRegistrationOtp: Joi.object({
    mobile: Joi.string().pattern(/^[6-9]\d{9}$/).required()
  }),


  verifyRegistrationOtp: Joi.object({
    mobile: Joi.string().pattern(/^[6-9]\d{9}$/).required(),
    otp: Joi.string().length(6).pattern(/^[0-9]{6}$/).required()
  }),

  sendLoginOtp: Joi.object({
    email: Joi.string().email().optional(),
    mobile: Joi.string().pattern(/^[6-9]\d{9}$/).optional()
  }).or('email', 'mobile'),

  verifyLoginOtp: Joi.object({
    email: Joi.string().email().optional(),
    mobile: Joi.string().pattern(/^[6-9]\d{9}$/).optional(),
    otp: Joi.string().length(6).pattern(/^[0-9]{6}$/).required()
  }).or('email', 'mobile')
};

const projectSchemas = {
  createProject: Joi.object({
    name: Joi.string().required(),
    description: Joi.string().optional(),
    organizationId: Joi.string().required(),
    createdBy: Joi.string().required()
  }),

  updateProject: Joi.object({
    name: Joi.string().optional(),
    description: Joi.string().optional(),
    status: Joi.string().optional()
  })
};

module.exports = {
  commonSchemas,
  documentSchemas,
  authSchemas,
  projectSchemas
};
