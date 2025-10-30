const Bull = require('bull');
const Redis = require('ioredis');

const redisUrl = process.env.REDIS_URI || 'redis://:redis123@redis:6379';
const connection = new Redis(redisUrl);

const analyzeQueue = new Bull('ai-analyze', redisUrl);

module.exports = { analyzeQueue, connection };


