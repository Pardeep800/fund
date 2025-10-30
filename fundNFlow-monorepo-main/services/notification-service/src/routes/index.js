const { Router } = require('express');
const notificationRoutes = require('./notification.routes');

const router = Router();

router.use('/', notificationRoutes);

module.exports = router;


