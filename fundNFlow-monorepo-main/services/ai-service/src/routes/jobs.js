const express = require('express');
const controller = require('../controllers/aiController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/analyze', authenticate, controller.createAnalyzeJob);
router.post('/extract', authenticate, controller.extractDocuments);
router.get('/history', authenticate, controller.getHistory);
router.get('/:id/status', authenticate, controller.getExtractionStatus);
router.get('/:id', authenticate, controller.getJob);

module.exports = router;


