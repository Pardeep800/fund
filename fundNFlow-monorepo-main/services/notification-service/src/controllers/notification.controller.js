const queue = require('../queue/queue');

const queueSms = async (req, res) => {
    try {
        const { mobile, message } = req.body;
        await queue.add({ type: 'sms', data: { mobile, message } });
        res.json({ success: true, message: 'SMS queued for delivery' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to send SMS' });
    }
};

const queueEmail = async (req, res) => {
    try {
        const { to, subject, template, data } = req.body;
        await queue.add({ type: 'email', data: { to, subject, template, data } });
        res.json({ success: true, message: 'Email queued for delivery' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to send email' });
    }
};

module.exports = { queueSms, queueEmail };


