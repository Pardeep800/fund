const { getVerifiedFlag } = require('../services/status.service');

const getPanStatus = async (req, res) => {
    try {
        const { pan } = req.body;
        const verified = await getVerifiedFlag(`pan_verified:${pan.toUpperCase()}`);
        res.json({ verified, pan: pan.toUpperCase() });
    } catch (error) {
        res.status(500).json({ verified: false });
    }
};

const getGstStatus = async (req, res) => {
    try {
        const { gstin } = req.body;
        const verified = await getVerifiedFlag(`gst_verified:${gstin.toUpperCase()}`);
        res.json({ verified, gstin: gstin.toUpperCase() });
    } catch (error) {
        res.status(500).json({ verified: false });
    }
};

module.exports = { getPanStatus, getGstStatus };


