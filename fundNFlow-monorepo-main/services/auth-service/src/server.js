require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.AUTH_SERVICE_PORT || 5001;
const MONGODB_URI = process.env.MONGODB_URI

console.log('MONGODB_URI', MONGODB_URI);
const connectWithRetry = async () => {
    try {
        await mongoose.connect(MONGODB_URI, { dbName: process.env.MONGO_DB || 'fundnflow' });
        app.listen(PORT, () => {
            console.log(`Auth Service running on port ${PORT}`)
            console.log(`Mongo URI: ${MONGODB_URI}`);
        });
    } catch (err) {
        console.error('Mongo connection error, retrying in 3s', err.message);
        setTimeout(connectWithRetry, 3000);
    }
};

connectWithRetry();


