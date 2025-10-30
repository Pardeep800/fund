const axios = require('axios');
const { getCache, setCache, setVerifiedFlag } = require('../store/cache');

const verifyPan = async (pan) => {
    const cached = await getCache('pan', pan);
    if (cached) return { data: cached, cached: true };
    let result;
    if (process.env.MOCK_EXTERNAL_APIS === 'true' || process.env.NODE_ENV === 'development') {
        await new Promise(r => setTimeout(r, 1000));
        result = { valid: true, pan, name: 'Test Business Owner', category: 'Individual', status: 'Active' };
    } else {
        const response = await axios.post(process.env.PAN_API_URL, { pan }, { headers: { Authorization: `Bearer ${process.env.PAN_API_KEY}`, 'Content-Type': 'application/json' }, timeout: 10000 });
        result = { valid: response.data.valid || false, pan, name: response.data.name, category: response.data.category, status: response.data.status };
    }
    if (!result.valid) { const e = new Error('Invalid PAN number. Please check and try again.'); e.statusCode = 400; throw e; }
    await setCache('pan', pan, result);
    await setVerifiedFlag(`pan_verified:${pan}`, 30 * 60);
    return { data: result, cached: false };
};

module.exports = { verifyPan };


