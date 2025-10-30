const { v4: uuidv4 } = require('uuid');
const Logger = require('@fundnflow/logger');
const { response } = require('@fundnflow/utils');
const { analyzeFinancials } = require('../services/analyzer');
const { parsePdfBuffer } = require('../services/parser');
const { downloadToBuffer } = require('../services/downloader');
const { withSas } = require('../utils/url');
const { analyzeQueue } = require('../queue/jobs');
const { processFinancialJob } = require('../services/jobProcessor');
const AnalyzeJob = require('../models/AnalyzeJob');

const logger = new Logger('ai-controller');

module.exports = {
    health: (req, res) => res.json({ status: 'healthy', service: 'ai-service' }),

    analyze: async (req, res, next) => {
        try {
            const { text, metadata, bankCriteria } = req.body || {};
            if (!text || typeof text !== 'string') {
                return res.status(400).json(response.error('text (string) is required', 400));
            }
            const result = await analyzeFinancials({ text, metadata, bankCriteria });
            res.json(response.success(result, 'Analysis completed'));
        } catch (error) {
            logger.error('Analyze failed', { error: error.message });
            next(error);
        }
    },

    parseUpload: async (req, res, next) => {
        try {
            if (!req.file) return res.status(400).json(response.error('file is required', 400));
            const text = await parsePdfBuffer(req.file.buffer);
            res.json(response.success({ text }, 'Parsed successfully'));
        } catch (error) {
            logger.error('Parse failed', { error: error.message });
            next(error);
        }
    },

    analyzeDocument: async (req, res, next) => {
        try {
            if (!req.file) return res.status(400).json(response.error('file is required', 400));
            const { metadata, bankCriteria } = req.body || {};
            const text = await parsePdfBuffer(req.file.buffer);
            const result = await analyzeFinancials({ text, metadata, bankCriteria });
            res.json(response.success(result, 'Analysis completed'));
        } catch (error) {
            logger.error('Analyze-document failed', { error: error.message });
            next(error);
        }
    },

    extractByUrl: async (req, res, next) => {
        try {
            let { url } = req.body || {};
            if (!url || typeof url !== 'string') return res.status(400).json(response.error('url (string) is required', 400));
            url = withSas(url);
            const buffer = await downloadToBuffer(url);
            const text = await parsePdfBuffer(buffer);
            res.json(response.success({ text, source: 'url' }, 'Extracted successfully'));
        } catch (error) {
            logger.error('Extract failed', { error: error.message });
            next(error);
        }
    },

    createAnalyzeJob: async (req, res, next) => {
        try {
            let { url, text, metadata, bankCriteria, applicationId } = req.body || {};
            const userId = req.user?.userId || req.user?.sub || req.user?.id;
            if (!url && !text) return res.status(400).json(response.error('Provide url or text', 400));
            if (!userId) return res.status(401).json(response.error('Authentication required. userId not found in token', 401));
            if (url) url = withSas(url);

            const job = await analyzeQueue.add({ url, text, metadata, bankCriteria }, { attempts: 2, removeOnComplete: 100, removeOnFail: 100 });

            const analyzeJobDoc = new AnalyzeJob({
                jobId: job.id,
                applicationId: applicationId || null,
                userId,
                url: url || null,
                text: text ? text.substring(0, 1000) + '...' : null,
                metadata: metadata || {},
                bankCriteria: bankCriteria || {},
                status: 'queued'
            });
            await analyzeJobDoc.save();

            res.status(202).json(response.success({ jobId: job.id }, 'Job accepted'));
        } catch (error) {
            logger.error('Create job failed', { error: error.message });
            next(error);
        }
    },

    getJob: async (req, res, next) => {
        try {
            const { id } = req.params;
            const job = await analyzeQueue.getJob(id);
            if (!job) return res.status(404).json(response.error('Job not found', 404));
            const state = await job.getState();
            const progress = job._progress || 0;
            const result = job.returnvalue;

            const analyzeJobDoc = await AnalyzeJob.findOne({ jobId: id });
            if (analyzeJobDoc && state === 'completed') {
                analyzeJobDoc.results = result;
                analyzeJobDoc.status = 'completed';
                analyzeJobDoc.progress = 100;
                await analyzeJobDoc.save();
            }

            res.json(response.success({
                id,
                state,
                progress,
                result,
                createdAt: analyzeJobDoc?.createdAt,
                completedAt: analyzeJobDoc?.completedAt,
                processingTime: analyzeJobDoc?.processingTime
            }));
        } catch (error) {
            logger.error('Get job failed', { error: error.message });
            next(error);
        }
    },

    getHistory: async (req, res, next) => {
        try {
            const { applicationId, userId } = req.query;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            const status = req.query.status;

            if (!applicationId && !userId) {
                return res.status(400).json(response.error('Provide applicationId or userId', 400));
            }

            const filter = {};
            if (applicationId) filter.applicationId = applicationId;
            if (userId) filter.userId = userId;
            if (status) filter.status = status;

            const jobs = await AnalyzeJob.paginate(filter, {
                page,
                limit,
                sort: { createdAt: -1 }
            });

            res.json(response.success({
                jobs: jobs.docs,
                pagination: {
                    page: jobs.page,
                    limit: jobs.limit,
                    total: jobs.totalDocs,
                    pages: jobs.totalPages,
                    hasNextPage: jobs.hasNextPage,
                    hasPrevPage: jobs.hasPrevPage
                }
            }, 'History retrieved successfully'));
        } catch (error) {
            logger.error('Get history failed', { error: error.message });
            next(error);
        }
    },

    extractDocuments: async (req, res, next) => {
        try {
            const { files, metadata = {}, bankCriteria = {}, applicationId } = req.body || {};
            const userId = req.user?.userId || req.user?.sub || req.user?.id;

            if (!files || typeof files !== 'object' || Object.keys(files).length === 0) {
                return res.status(400).json(response.error('files (object with URLs) is required', 400));
            }

            if (!userId) {
                return res.status(401).json(response.error('Authentication required. userId not found in token', 401));
            }

            logger.info('Financial document extraction request received', {
                fileCount: Object.keys(files).length,
                userId,
                applicationId
            });

            const jobId = uuidv4();

            const analyzeJobDoc = new AnalyzeJob({
                jobId,
                applicationId: applicationId || null,
                userId,
                files,
                metadata,
                bankCriteria,
                status: 'queued',
                stage: 'initializing',
                subText: 'Job queued for processing',
                totalFiles: Object.keys(files).length,
                processedFiles: 0,
                currentStep: 'Initializing...',
                createdAt: new Date()
            });

            await analyzeJobDoc.save();

            logger.info('Financial extraction job created', { jobId, userId });

            res.status(202).json(response.success({
                jobId,
                status: 'queued',
                message: 'Financial document extraction initiated',
                data: {
                    jobId,
                    status: 'queued',
                    totalFiles: Object.keys(files).length,
                    estimatedDuration: Math.ceil(Object.keys(files).length * 0.5),
                    statusUrl: `/jobs/${jobId}`
                }
            }));

            processFinancialJob(jobId).catch(error => {
                logger.error(`Failed to process financial job ${jobId}:`, error);
            });

        } catch (error) {
            logger.error('Extract documents failed', { error: error.message });
            next(error);
        }
    },

    getExtractionStatus: async (req, res, next) => {
        try {
            const { jobId } = req.params;

            const job = await AnalyzeJob.findOne({ jobId });
            if (!job) {
                return res.status(404).json(response.error('Job not found', 404));
            }

            res.json(response.success({
                jobId: job.jobId,
                status: job.status,
                progress: {
                    percentage: job.progress || 0,
                    stage: job.stage || job.status,
                    subText: job.subText || `Status: ${job.status}`,
                    totalFiles: job.totalFiles || 0,
                    processedFiles: job.processedFiles || 0,
                    currentStep: job.currentStep || 'Processing...'
                },
                createdAt: job.createdAt,
                startedAt: job.startedAt,
                completedAt: job.completedAt,
                processingTime: job.processingTime,
                error: job.error,
                results: job.results,
                files: job.files
            }, 'Status retrieved successfully'));
        } catch (error) {
            logger.error('Get extraction status failed', { error: error.message });
            next(error);
        }
    }
};


