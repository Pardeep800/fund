const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const Logger = require('@fundnflow/logger');
const mongoose = require('mongoose');
const routes = require('./routes');
const jobsRoutes = require('./routes/jobs');
const secureRoutes = require('./routes/secure');

dotenv.config();
const logger = new Logger('ai-service-server');

async function startServer() {
    try {
        const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
        if (!mongoUri) {
            throw new Error('MONGO_URI or MONGODB_URI must be set for ai-service');
        }
        await mongoose.connect(mongoUri, { maxPoolSize: 10, serverSelectionTimeoutMS: 5000, socketTimeoutMS: 45000 });
        logger.info('✅ MongoDB connected successfully');

        const app = express();
        app.set('trust proxy', 1);

        app.use(cors({
            origin: (origin, cb) => cb(null, true),
            credentials: true,
            methods: ['GET', 'POST', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Request-ID', 'X-Correlation-ID', 'sec-ch-ua', 'sec-ch-ua-mobile', 'sec-ch-ua-platform', 'sec-fetch-mode', 'sec-fetch-site', 'sec-fetch-dest'],
            exposedHeaders: ['Content-Type', 'Content-Length']
        }));
        app.options('*', cors());

        app.use(helmet());

        app.use(morgan('combined'));

        app.use(express.json({ limit: '4mb' }));

        app.get('/health', (req, res) => {
            res.json({ status: 'healthy', service: 'ai-service' });
        });

        app.use('/', routes);
        app.use('/jobs', jobsRoutes);
        app.use('/secure', secureRoutes);

        const PORT = process.env.AI_SERVICE_PORT || 5010;
        app.listen(PORT, () => {
            logger.info('🚀 AI Service server running on port ' + PORT);
        });

    } catch (error) {
        logger.error('Failed to start server', { error: error.message });
        process.exit(1);
    }
}

startServer();