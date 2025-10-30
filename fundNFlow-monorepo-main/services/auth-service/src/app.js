const express = require('express');
const routes = require('./routes');
const { errorHandler } = require('@fundnflow/errors');

const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
    res.json({ status: 'healthy', service: 'auth-service' });
});

app.use('/', routes);

app.use(errorHandler);
module.exports = app;


