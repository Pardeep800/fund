const { Router } = require('express');
const panRoutes = require('./pan.routes');
const gstRoutes = require('./gst.routes');
const statusRoutes = require('./status.routes');

const router = Router();

router.use('/pan', panRoutes);
router.use('/gst', gstRoutes);
router.use('/verify-status', statusRoutes);

module.exports = router;


