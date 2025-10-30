require('dotenv').config();
const app = require('./app');
const PORT = process.env.VERIFICATION_SERVICE_PORT || 5002;
app.listen(PORT, () => { console.log(`Verification Service running on port ${PORT}`); });
module.exports = app;


