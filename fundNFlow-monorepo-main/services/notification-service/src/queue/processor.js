const queue = require('./queue');
const transport = require('../services/email');
const { sendSMS } = require('../services/sms');
const templates = require('../templates');

queue.process(async (job) => {
    const { type, data } = job.data;
    if (type === 'sms') {
        await sendSMS(data.mobile, data.message);
    } else if (type === 'email') {
        const template = templates[data.template](data.data);
        await transport.sendMail({ from: process.env.FROM_EMAIL || 'noreply@fundnflow.com', to: data.to, subject: data.subject || template.subject, html: template.html });
    }
    return { success: true };
});


