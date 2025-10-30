const Logger = require("@fundnflow/logger");
const { ValidationError, NotFoundError } = require("@fundnflow/errors");
const { helpers, response } = require("@fundnflow/utils");
const storageFactory = require("../services/storageFactory");
const Document = require("../models/Document");

const logger = new Logger("document-service-controller");

class DocumentController {
    constructor() {
        this.uploadDocument = this.uploadDocument.bind(this);
        this.uploadMultipleDocuments = this.uploadMultipleDocuments.bind(this);
        this.getDocuments = this.getDocuments.bind(this);
        this.getDocumentById = this.getDocumentById.bind(this);
        this.deleteDocument = this.deleteDocument.bind(this);
        this.deleteDocuments = this.deleteDocuments.bind(this);
    }

    async uploadDocument(req, res, next) {
        try {
            const file = req.file;
            const {
                filename,
                originalName,
                mimeType,
                size,
                uploadedBy,
            } = req.body;

            if (!file) {
                throw new ValidationError("File is required");
            }

            const fileHash = helpers.generateHash(file.buffer);
            const storageService = storageFactory.getStorageService();

            let documentData = {
                filename: filename || file.originalname,
                originalName: originalName || file.originalname,
                mimeType: mimeType || file.mimetype,
                size: size || file.size,
                fileHash,
                uploadedBy,
                status: "uploaded",
            };

            const uploadResult = await storageService.uploadFile(file);

            documentData.path = uploadResult.path;
            documentData.url = uploadResult.url;

            const document = new Document(documentData);
            await document.save();

            logger.info("Document uploaded successfully", {
                documentId: document.documentId,
                filename: document.filename,
                uploadedBy,
            });

            res.status(201).json(
                response.success(document, "Document uploaded successfully")
            );
        } catch (error) {
            logger.error("Document upload failed", { error: error.message });
            next(error);
        }
    }

    async uploadMultipleDocuments(req, res, next) {
        try {
            const files = req.files;
            const { uploadedBy } = req.body;

            if (!files || !Array.isArray(files) || files.length === 0) {
                throw new ValidationError("Files are required");
            }

            const storageService = storageFactory.getStorageService();
            const savedDocuments = [];

            for (const file of files) {
                const fileHash = helpers.generateHash(file.buffer);
                const uploadResult = await storageService.uploadFile(file);

                const document = new Document({
                    filename: file.originalname,
                    originalName: file.originalname,
                    mimeType: file.mimetype,
                    size: file.size,
                    fileHash,
                    uploadedBy,
                    status: "uploaded",
                    path: uploadResult.path,
                    url: uploadResult.url,
                });

                await document.save();
                savedDocuments.push(document);
            }

            logger.info("Multiple documents uploaded successfully", { count: savedDocuments.length, uploadedBy });
            res.status(201).json(response.success(savedDocuments, "Documents uploaded successfully"));
        } catch (error) {
            logger.error("Multiple documents upload failed", { error: error.message });
            next(error);
        }
    }

    async getDocuments(req, res, next) {
        try {
            const {
                page = 1,
                limit = 10,
                status,
                uploadedBy
            } = req.query;

            const filter = {
                isActive: true
            };

            if (status) filter.status = status;
            if (uploadedBy) filter.uploadedBy = uploadedBy;

            const options = {
                page: parseInt(page),
                limit: parseInt(limit),
                sort: { createdAt: -1 },
                select: '-__v'
            };

            const documents = await Document.paginate(filter, options);

            logger.info("Documents retrieved successfully", {
                count: documents.docs.length,
                total: documents.totalDocs,
                page: documents.page
            });

            res.json(
                response.paginated(
                    documents.docs,
                    documents.page,
                    documents.limit,
                    documents.totalDocs
                )
            );
        } catch (error) {
            logger.error("Get documents failed", { error: error.message });
            next(error);
        }
    }

    async getDocumentById(req, res, next) {
        try {
            const { documentId } = req.params;

            const document = await Document.findOne({
                documentId,
                isActive: true
            }).select('-__v');

            if (!document) {
                throw new NotFoundError("Document");
            }

            logger.info("Document retrieved successfully", {
                documentId: document.documentId,
                filename: document.filename
            });

            res.json(
                response.success(document, "Document retrieved successfully")
            );
        } catch (error) {
            logger.error("Get document by ID failed", { error: error.message });
            next(error);
        }
    }

    async deleteDocument(req, res, next) {
        try {
            const { documentId } = req.params;
            const document = await Document.findOne({ documentId, isActive: true });
            if (!document) {
                throw new NotFoundError("Document");
            }

            const storageService = storageFactory.getStorageService();
            if (document.path) {
                try {
                    await storageService.deleteFile(document.path);
                } catch (e) {
                    logger.warn("Storage delete failed, continuing to soft-delete record", { error: e.message, documentId });
                }
            }

            document.isActive = false;
            document.status = "deleted";
            await document.save();

            logger.info("Document deleted", { documentId });
            res.json(response.success({ documentId }, "Document deleted"));
        } catch (error) {
            logger.error("Delete document failed", { error: error.message });
            next(error);
        }
    }

    async deleteDocuments(req, res, next) {
        try {
            const { documentIds } = req.body || {};
            if (!Array.isArray(documentIds) || documentIds.length === 0) {
                throw new ValidationError("documentIds (array) is required");
            }

            const storageService = storageFactory.getStorageService();
            const docs = await Document.find({ documentId: { $in: documentIds }, isActive: true });

            for (const doc of docs) {
                if (doc.path) {
                    try { await storageService.deleteFile(doc.path); } catch (e) {
                        logger.warn("Storage delete failed for one item", { error: e.message, documentId: doc.documentId });
                    }
                }
                doc.isActive = false;
                doc.status = "deleted";
                await doc.save();
            }

            logger.info("Bulk documents deleted", { count: docs.length });
            res.json(response.success({ deletedCount: docs.length }, "Documents deleted"));
        } catch (error) {
            logger.error("Bulk delete documents failed", { error: error.message });
            next(error);
        }
    }
}

module.exports = new DocumentController();
