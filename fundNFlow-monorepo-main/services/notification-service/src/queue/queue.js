const Bull = require('bull');
const queue = new Bull('notifications', process.env.REDIS_URI || 'redis://localhost:6380');
module.exports = queue;


