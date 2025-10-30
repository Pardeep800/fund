const axios = require('axios');

const sendViaTwilio = async (mobile, message) => {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioNumber = process.env.TWILIO_PHONE_NUMBER;
    const response = await axios.post(
        `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
        new URLSearchParams({ To: `+91${mobile}`, From: twilioNumber, Body: message }),
        { auth: { username: accountSid, password: authToken } }
    );
    return response.data;
};

const sendViaMSG91Flow = async (mobile, variables = {}) => {
    const authKey = process.env.MSG91_AUTH_KEY;
    const templateId = process.env.MSG91_TEMPLATE_ID;
    if (!authKey || !templateId) throw new Error('MSG91_AUTH_KEY or MSG91_TEMPLATE_ID missing');
    const response = await axios.post(
        'https://control.msg91.com/api/v5/flow',
        {
            template_id: templateId,
            recipients: [
                {
                    mobiles: `91${mobile}`,
                    ...variables
                }
            ]
        },
        { headers: { accept: 'application/json', authkey: authKey, 'content-type': 'application/json' } }
    );
    return response.data;
};

const sendSMS = async (mobile, message) => {
    if (process.env.NODE_ENV === 'development') {
        return { success: true, mock: true };
    }
    const provider = process.env.SMS_PROVIDER || 'msg91';
    if (provider === 'twilio') return await sendViaTwilio(mobile, message);
    if (provider === 'msg91') {
        const varKey = process.env.MSG91_VAR_KEY || 'OTP';
        return await sendViaMSG91Flow(mobile, { [varKey]: message });
    }
    throw new Error('Invalid SMS provider');
};

module.exports = { sendSMS };


