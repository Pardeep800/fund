const { Router } = require('express');
const { body } = require('express-validator');
const { validate } = require('../shared/validate');
const controller = require('../controllers/gst.controller');

const router = Router();

router.post('/', [
    body('gstin').matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/).withMessage('Invalid GSTIN format'),
    validate
], controller.verifyGst);

module.exports = router;


