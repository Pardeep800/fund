require('dotenv').config();
const app = require('./app');
require('./queue/processor');
const PORT = process.env.NOTIFICATION_SERVICE_PORT || 5007;
app.listen(PORT, () => { console.log(`Notification Service running on port ${PORT}`); });
module.exports = app;


