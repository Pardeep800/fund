const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const controller = require('../controllers/aiController');

router.get('/health', controller.health);
router.post('/analyze', controller.analyze);

module.exports = router;

// Parse PDF to text
router.post('/parse', upload.uploadSingle('file'), controller.parseUpload);

// Upload + parse + analyze in one call
router.post('/analyze-document', upload.uploadSingle('file'), controller.analyzeDocument);

router.post('/extract', controller.extractByUrl);


