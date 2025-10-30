const { Router } = require('express');
const { body } = require('express-validator');
const { validate } = require('../shared/validate');
const controller = require('../controllers/pan.controller');

const router = Router();

router.post('/', [
    body('pan').matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/).withMessage('Invalid PAN format. Format: ABCDE1234F'),
    validate
], controller.verifyPan);

module.exports = router;


