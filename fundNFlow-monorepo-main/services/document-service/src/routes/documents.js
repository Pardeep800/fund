const express = require("express");
const documentController = require("../controllers/documentController");
const { authenticate } = require("../middleware/authenticate");
const { validateFileUpload } = require("../middleware/validate");
const uploadMiddleware = require("../middleware/upload");
// const rateLimiter = require("../middleware/rateLimiter");

const router = express.Router();

router.get(
    "/health",
    (req, res) => {
        res.json({ status: "healthy", service: "document-service" });
    }
);

router.post(
    "/upload",
    authenticate,
    uploadMiddleware.uploadSingle("file"),
    validateFileUpload(),
    documentController.uploadDocument
);

router.post(
    "/upload-multiple",
    authenticate,
    uploadMiddleware.uploadMultiple("files", 10),
    documentController.uploadMultipleDocuments
);

router.get(
    "/",
    authenticate,
    documentController.getDocuments
);

router.get(
    "/:documentId",
    authenticate,
    documentController.getDocumentById
);

router.delete(
    "/:documentId",
    authenticate,
    documentController.deleteDocument
);

router.post(
    "/delete",
    authenticate,
    documentController.deleteDocuments
);

module.exports = router;
