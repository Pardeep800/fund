const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadAndAnalyze } = require('../controllers/complianceController');

const router = express.Router();

router.post('/upload-analyze', auth, upload.uploadSingle('file'), uploadAndAnalyze);

module.exports = router;


