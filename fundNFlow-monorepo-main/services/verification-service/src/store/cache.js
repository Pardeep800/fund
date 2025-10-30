const { redis } = require('./redis');

const cacheKey = (type, id) => `verification:${type}:${id}`;

const setCache = async (type, id, data) => {
    await redis.setex(cacheKey(type, id), 30 * 24 * 60 * 60, JSON.stringify(data));
};

const getCache = async (type, id) => {
    const val = await redis.get(cacheKey(type, id));
    return val ? JSON.parse(val) : null;
};

const setVerifiedFlag = async (key, ttlSeconds) => {
    await redis.setex(key, ttlSeconds, 'true');
};

module.exports = { setCache, getCache, setVerifiedFlag };


