const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const Logger = require('@fundnflow/logger');
const ServiceSetup = require('@fundnflow/event-bus').ServiceSetup;
const { AUDIT_EVENTS } = require('@fundnflow/event-bus').EventTypes;
const AuditLog = require('./models/AuditLog');

const logger = new Logger('audit-service');

async function start() {
    try {
        const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
        if (!mongoUri) throw new Error('MONGODB_URI not set');
        await mongoose.connect(mongoUri);

        const setup = new ServiceSetup();
        const redisUrl = process.env.REDIS_URI || 'redis://:redis123@redis:6379';
        await setup.initialize(redisUrl);
        const bus = setup.getEventBus();

        await bus.subscribe(AUDIT_EVENTS.ACTION_PERFORMED, async (evt) => {
            try {
                const { userId, action, resource, metadata } = evt.payload || {};
                await AuditLog.create({ userId, action, resource, metadata, timestamp: new Date(evt.timestamp) });
            } catch (e) {
                logger.error('Failed to persist audit log', { error: e.message });
            }
        });

        const app = express();
        app.use(cors());
        app.use(helmet());
        app.use(morgan('combined'));
        app.use(express.json());

        app.get('/health', (req, res) => res.json({ status: 'healthy', service: 'audit-service' }));

        app.get('/logs', async (req, res) => {
            const { userId, action, page = 1, limit = 20 } = req.query;
            const filter = {};
            if (userId) filter.userId = userId;
            if (action) filter.action = action;
            const docs = await AuditLog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
            res.json({ success: true, data: docs });
        });

        const port = process.env.AUDIT_SERVICE_PORT || 5015;
        app.listen(port, () => logger.info('audit-service listening on ' + port));
    } catch (e) {
        logger.error('audit-service failed to start', { error: e.message });
        process.exit(1);
    }
}

start();


