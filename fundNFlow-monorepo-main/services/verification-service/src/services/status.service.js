const { redis } = require('../store/redis');

const getVerifiedFlag = async (key) => {
    const val = await redis.get(key);
    return val === 'true';
};

module.exports = { getVerifiedFlag };


