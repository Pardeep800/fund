const { Router } = require('express');
const { body } = require('express-validator');
const controller = require('../controllers/notification.controller');

const router = Router();

router.post('/send-sms', [body('mobile').matches(/^[6-9]\d{9}$/), body('message').notEmpty()], controller.queueSms);
router.post('/send-email', [body('to').isEmail(), body('template').notEmpty()], controller.queueEmail);

module.exports = router;


