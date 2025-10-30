const axios = require('axios');
const { getCache, setCache, setVerifiedFlag } = require('../store/cache');

const verifyGst = async (gstin) => {
    const cached = await getCache('gst', gstin);
    if (cached) return { data: cached, cached: true };
    let result;
    if (process.env.MOCK_EXTERNAL_APIS === 'true' || process.env.NODE_ENV === 'development') {
        await new Promise(r => setTimeout(r, 1500));
        result = { valid: true, gstin, legalName: 'Test Business Private Limited', tradeName: 'Test Business', registrationDate: '2020-01-01', status: 'Active', businessType: 'Private Limited Company', address: '123 Test Street, Test City, Test State - 123456', stateJurisdiction: 'Test State' };
    } else {
        const response = await axios.post(process.env.GST_API_URL, { gstin }, { headers: { Authorization: `Bearer ${process.env.GST_API_KEY}`, 'Content-Type': 'application/json' }, timeout: 10000 });
        result = { valid: response.data.valid || false, gstin, legalName: response.data.legalName, tradeName: response.data.tradeName, registrationDate: response.data.registrationDate, status: response.data.status, businessType: response.data.businessType, address: response.data.address, stateJurisdiction: response.data.stateJurisdiction };
    }
    if (!result.valid) { const e = new Error('Invalid GSTIN. Please check and try again.'); e.statusCode = 400; throw e; }
    await setCache('gst', gstin, result);
    await setVerifiedFlag(`gst_verified:${gstin}`, 30 * 60);
    return { data: result, cached: false };
};

module.exports = { verifyGst };


