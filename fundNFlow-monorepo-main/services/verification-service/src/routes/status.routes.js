const { Router } = require('express');
const controller = require('../controllers/status.controller');

const router = Router();

router.post('/pan', controller.getPanStatus);
router.post('/gst', controller.getGstStatus);

module.exports = router;


