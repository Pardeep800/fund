const service = require('../services/gst.service');

const verifyGst = async (req, res) => {
    try {
        const { gstin } = req.body;
        const gstinUpper = gstin.toUpperCase();
        const result = await service.verifyGst(gstinUpper);
        res.json({ success: true, message: 'GSTIN verified successfully', data: result.data, cached: result.cached });
    } catch (error) {
        const status = error.statusCode || 500;
        res.status(status).json({ success: false, message: error.message || 'GSTIN verification failed' });
    }
};

module.exports = { verifyGst };


