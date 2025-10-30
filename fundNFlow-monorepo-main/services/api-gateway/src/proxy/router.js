const { createProxyMiddleware } = require('http-proxy-middleware');
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, message: 'Too many requests from this IP' });

const services = {
    '/api/auth': {
        target: process.env.AUTH_SERVICE_URL || 'http://auth-service:5001',
        changeOrigin: true,
        timeout: parseInt(process.env.API_GATEWAY_TIMEOUT) || 60000,
        proxyTimeout: parseInt(process.env.API_GATEWAY_PROXY_TIMEOUT) || 60000,
        logLevel: 'debug',
        pathRewrite: { '^/api/auth': '' }
    },
    '/api/verification': {
        target: process.env.VERIFICATION_SERVICE_URL || 'http://verification-service:5002',
        changeOrigin: true,
        timeout: parseInt(process.env.API_GATEWAY_TIMEOUT) || 60000,
        proxyTimeout: parseInt(process.env.API_GATEWAY_PROXY_TIMEOUT) || 60000,
        pathRewrite: { '^/api/verification': '' }
    },
    '/api/notifications': {
        target: process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:5007',
        changeOrigin: true,
        timeout: parseInt(process.env.API_GATEWAY_TIMEOUT) || 60000,
        proxyTimeout: parseInt(process.env.API_GATEWAY_PROXY_TIMEOUT) || 60000,
        pathRewrite: { '^/api/notifications': '' }
    },
    '/api/documents': {
        target: process.env.DOCUMENT_SERVICE_URL || 'http://document-service:5003',
        changeOrigin: true,
        timeout: parseInt(process.env.API_GATEWAY_TIMEOUT) || 60000,
        proxyTimeout: parseInt(process.env.API_GATEWAY_PROXY_TIMEOUT) || 60000,
        pathRewrite: { '^/api/documents': '' }
    },
    '/api/ai': {
        target: process.env.AI_SERVICE_URL || 'http://ai-service:5010',
        changeOrigin: true,
        timeout: parseInt(process.env.API_GATEWAY_TIMEOUT) || 60000,
        proxyTimeout: parseInt(process.env.API_GATEWAY_PROXY_TIMEOUT) || 60000,
        pathRewrite: { '^/api/ai': '' }
    }
};

function setupProxyMiddleware(app) {
    console.log('Setting up proxy middleware...');
    console.log('Environment variables:', {
        AUTH_SERVICE_URL: process.env.AUTH_SERVICE_URL || 'not set',
        VERIFICATION_SERVICE_URL: process.env.VERIFICATION_SERVICE_URL || 'not set',
        NOTIFICATION_SERVICE_URL: process.env.NOTIFICATION_SERVICE_URL || 'not set',
        DOCUMENT_SERVICE_URL: process.env.DOCUMENT_SERVICE_URL || 'not set',
        AI_SERVICE_URL: process.env.AI_SERVICE_URL || 'not set'
    });

    Object.entries(services).forEach(([path, config]) => {
        if (!config.target || typeof config.target !== 'string') {
            console.error(`Invalid target URL for ${path}:`, config.target);
            throw new Error(`Invalid target URL for ${path}: ${config.target}`);
        }

        if (!config.target.startsWith('http://') && !config.target.startsWith('https://')) {
            console.error(`Invalid target URL format for ${path}: ${config.target}`);
            throw new Error(`Invalid target URL format for ${path}: ${config.target}`);
        }

        console.log(`Setting up proxy for ${path} -> ${config.target}`);

        try {
            app.use(path, limiter);

            const proxyMiddleware = createProxyMiddleware({
                target: config.target,
                changeOrigin: config.changeOrigin,
                timeout: config.timeout,
                proxyTimeout: config.proxyTimeout,
                secure: false,
                xfwd: true,
                pathRewrite: config.pathRewrite,
                on: {
                    error: (err, req, res) => {
                        console.error(`Proxy error for ${req.originalUrl}:`, err.message);
                        const isTimeout = err && (err.code === 'ETIMEDOUT' || (err.message && err.message.toLowerCase().includes('timeout')));
                        const isConnRefused = err && err.code === 'ECONNREFUSED';
                        const statusCode = isTimeout ? 504 : isConnRefused ? 502 : 503;
                        const code = isTimeout ? 'GATEWAY_TIMEOUT' : isConnRefused ? 'BAD_GATEWAY' : 'SERVICE_UNAVAILABLE';
                        const message = isTimeout ? 'Gateway Timeout' : isConnRefused ? 'Bad Gateway' : 'Service temporarily unavailable';

                        if (!res.headersSent) {
                            res.status(statusCode).json({
                                success: false,
                                error: {
                                    code,
                                    message,
                                    statusCode,
                                    timestamp: new Date().toISOString(),
                                    path: req.originalUrl,
                                    method: req.method
                                }
                            });
                        }
                    },
                    proxyReq: (proxyReq, req) => {
                        console.log(`Proxying ${req.method} ${req.originalUrl} -> ${config.target}${req.url}`);

                        proxyReq.setTimeout(config.timeout, () => {
                            console.error(`Proxy request timeout for ${path}`);
                            proxyReq.destroy();
                        });
                    },
                    proxyRes: (proxyRes) => {
                        console.log(`Proxy response from ${config.target}: ${proxyRes.statusCode}`, {
                            statusCode: proxyRes.statusCode,
                            statusMessage: proxyRes.statusMessage,
                            headers: {
                                'content-type': proxyRes.headers['content-type'],
                                'content-length': proxyRes.headers['content-length'],
                            },
                        });
                    }
                }
            });

            app.use(path, proxyMiddleware);
        } catch (error) {
            console.error(`Failed to create proxy middleware for ${path}:`, error);
            throw new Error(`Failed to create proxy middleware for ${path}: ${error.message}`);
        }
    });
}

module.exports = { setupProxyMiddleware };