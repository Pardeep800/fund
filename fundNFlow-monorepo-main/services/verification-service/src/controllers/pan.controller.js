const service = require('../services/pan.service');

const verifyPan = async (req, res) => {
    try {
        const { pan } = req.body;
        const panUpper = pan.toUpperCase();
        const result = await service.verifyPan(panUpper);
        res.json({ success: true, message: 'PAN verified successfully', data: result.data, cached: result.cached });
    } catch (error) {
        const status = error.statusCode || 500;
        res.status(status).json({ success: false, message: error.message || 'PAN verification failed' });
    }
};

module.exports = { verifyPan };


