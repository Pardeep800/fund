const Joi = require('joi');
const pino = require('pino');

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

const validate = (schema) => (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
        return res.status(400).json({
            success: false,
            errors: error.details.map(d => ({ field: d.path.join('.'), message: d.message }))
        });
    }
    req.body = value;
    next();
};

module.exports = { Joi, logger, validate };


