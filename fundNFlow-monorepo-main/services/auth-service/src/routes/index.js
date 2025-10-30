const { Router } = require('express');
const { body } = require('express-validator');
const { asyncHandler } = require('@fundnflow/errors');
const { validate, schemas } = require('@fundnflow/validators');
const controller = require('../controllers/auth.controller');

const router = Router();

router.post('/send-otp', validate(schemas.authSchemas.sendRegistrationOtp), asyncHandler(controller.sendOtp));
router.post('/verify-otp', validate(schemas.authSchemas.verifyRegistrationOtp), asyncHandler(controller.verifyOtp));
router.post('/register', validate(schemas.authSchemas.fundRegister), asyncHandler(controller.register));
router.post('/login', validate(schemas.authSchemas.fundLogin), asyncHandler(controller.login));

// OTP-based login
router.post('/login/send-otp', validate(schemas.authSchemas.sendLoginOtp), asyncHandler(controller.sendLoginOtp));
router.post('/login/verify-otp', validate(schemas.authSchemas.verifyLoginOtp), asyncHandler(controller.verifyLoginOtp));

// Dev endpoints (bypass verification) - remove in production
router.post('/dev/register', [body('email').isEmail(), body('mobile').notEmpty()], asyncHandler(controller.devRegister));
router.post('/dev/token', [], asyncHandler(controller.devToken));

module.exports = router;


