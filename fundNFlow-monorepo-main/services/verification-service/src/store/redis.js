const Redis = require('ioredis');
const redis = new Redis(process.env.REDIS_URI || 'redis://localhost:6380');
module.exports = { redis };


