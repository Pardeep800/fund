const Logger = require('@fundnflow/logger');
const { analyzeFinancials } = require('./services/analyzer');
const { parsePdfBuffer } = require('./services/parser');
const { downloadToBuffer } = require('./services/downloader');
const { analyzeQueue } = require('./queue/jobs');
const AnalyzeJob = require('./models/AnalyzeJob');

const logger = new Logger('ai-worker');

analyzeQueue.process(async (job) => {
    const { url, text, metadata, bankCriteria } = job.data;

    try {
        const analyzeJobDoc = await AnalyzeJob.findOne({ jobId: job.id });
        if (analyzeJobDoc) {
            analyzeJobDoc.status = 'processing';
            analyzeJobDoc.progress = 5;
            await analyzeJobDoc.save();
        }
    } catch (error) {
        logger.error('Error updating job status', { error: error.message });
    }

    job.progress(5);

    let extractedText = text;
    if (!extractedText && url) {
        const buffer = await downloadToBuffer(url);
        job.progress(25);
        extractedText = await parsePdfBuffer(buffer);
        job.progress(50);
    }

    if (!extractedText || typeof extractedText !== 'string') {
        throw new Error('No text provided or extracted');
    }

    const result = await analyzeFinancials({ text: extractedText, metadata, bankCriteria });
    job.progress(100);

    try {
        const analyzeJobDoc = await AnalyzeJob.findOne({ jobId: job.id });
        if (analyzeJobDoc) {
            analyzeJobDoc.results = result;
            analyzeJobDoc.status = 'completed';
            analyzeJobDoc.progress = 100;
            await analyzeJobDoc.save();
        }
    } catch (error) {
        logger.error('Error saving job results', { error: error.message });
    }

    return { result };
});

analyzeQueue.on('failed', async (job, error) => {
    logger.error('Job failed', { jobId: job.id, error: error.message });
    try {
        const analyzeJobDoc = await AnalyzeJob.findOne({ jobId: job.id });
        if (analyzeJobDoc) {
            analyzeJobDoc.status = 'failed';
            analyzeJobDoc.error = error.message;
            await analyzeJobDoc.save();
        }
    } catch (err) {
        logger.error('Error updating failed job', { error: err.message });
    }
});

analyzeQueue.on('completed', (job) => {
    logger.info('Job completed', { jobId: job.id });
});

logger.info('AI worker started and processing queue: ai-analyze');


