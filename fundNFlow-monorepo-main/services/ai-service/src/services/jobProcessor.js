const Logger = require('@fundnflow/logger');
const { extractContentFromUrl } = require('./documentProcessor');
const { anonymize } = require('./anonymizer');
const { analyzeFinancials } = require('./analyzer');
const { generateSASUrlForBlob } = require('../utils/url');
const AnalyzeJob = require('../models/AnalyzeJob');

const logger = new Logger('ai-job-processor');

async function updateJobStatus(jobId, status, progress, additionalData = {}) {
    try {
        const updateData = {
            status,
            progress,
            ...additionalData
        };

        if (status === 'processing' && !additionalData.startedAt) {
            updateData.startedAt = new Date();
        }

        if (['completed', 'failed', 'cancelled'].includes(status)) {
            updateData.completedAt = new Date();
        }

        await AnalyzeJob.findOneAndUpdate({ jobId }, updateData);
    } catch (error) {
        logger.error(`Failed to update job status for ${jobId}:`, { error: error.message });
    }
}

async function processFinancialJob(jobId) {
    try {
        const job = await AnalyzeJob.findOne({ jobId });
        if (!job) {
            logger.error(`Job ${jobId} not found in database`);
            throw new Error(`Job ${jobId} not found`);
        }

        logger.info(`Processing financial job: ${jobId}`, {
            totalFiles: Object.keys(job.files || {}).length,
            userId: job.userId
        });

        await updateJobStatus(jobId, 'processing', 5, {
            stage: 'downloading',
            subText: 'Downloading documents from Azure...',
            currentStep: 'Downloading files'
        });

        const files = job.files || {};
        const fileEntries = Object.entries(files);
        const totalFiles = fileEntries.length;
        let processedFiles = 0;
        const extractedTexts = [];
        const fileResults = {};

        for (const [filename, fileUrl] of fileEntries) {
            try {
                logger.info(`Processing file: ${filename}`, { fileUrl: fileUrl.substring(0, 100) });

                await updateJobStatus(jobId, 'processing',
                    Math.floor(5 + (processedFiles / totalFiles) * 50), {
                    stage: 'extracting',
                    subText: `Extracting text from ${filename}...`,
                    processedFiles,
                    currentStep: `Processing ${filename}`
                });

                let finalUrl = fileUrl;
                if (fileUrl.includes('blob.core.windows.net')) {
                    finalUrl = generateSASUrlForBlob(fileUrl);
                    logger.info('Generated SAS URL for Azure blob access', { filename });
                }

                const extractedText = await extractContentFromUrl(finalUrl);
                extractedTexts.push(extractedText);
                fileResults[filename] = {
                    status: 'extracted',
                    textLength: extractedText.length,
                    url: fileUrl
                };

                processedFiles++;

                await updateJobStatus(jobId, 'processing',
                    Math.floor(5 + (processedFiles / totalFiles) * 50), {
                    stage: 'extracting',
                    subText: `Extracted ${processedFiles}/${totalFiles} files...`,
                    processedFiles,
                    currentStep: `Extracted ${filename}`
                });

            } catch (error) {
                logger.error(`Failed to process file ${filename}:`, { error: error.message });
                fileResults[filename] = {
                    status: 'failed',
                    error: error.message,
                    url: fileUrl
                };
                processedFiles++;
            }
        }

        if (extractedTexts.length === 0) {
            throw new Error('No text could be extracted from any files');
        }

        await updateJobStatus(jobId, 'processing', 60, {
            stage: 'anonymizing',
            subText: 'Anonymizing sensitive information...',
            processedFiles,
            currentStep: 'Anonymizing data'
        });

        const combinedText = extractedTexts.join('\n\n--- Document Separator ---\n\n');
        const anonymizedText = anonymize(combinedText);

        logger.info('Text anonymized', {
            originalLength: combinedText.length,
            anonymizedLength: anonymizedText.length
        });

        await updateJobStatus(jobId, 'processing', 75, {
            stage: 'analyzing',
            subText: 'Analyzing financial documents with AI...',
            processedFiles,
            currentStep: 'AI analysis in progress'
        });

        const analysisResult = await analyzeFinancials({
            text: anonymizedText,
            metadata: job.metadata || {},
            bankCriteria: job.bankCriteria || {}
        });

        await updateJobStatus(jobId, 'processing', 95, {
            stage: 'finalizing',
            subText: 'Finalizing results...',
            processedFiles,
            currentStep: 'Completing analysis'
        });

        const finalResults = {
            analysis: analysisResult,
            fileResults,
            summary: {
                totalFiles,
                processedFiles,
                successfulFiles: Object.values(fileResults).filter(r => r.status === 'extracted').length,
                failedFiles: Object.values(fileResults).filter(r => r.status === 'failed').length,
                totalTextLength: combinedText.length,
                anonymizedTextLength: anonymizedText.length
            },
            processedAt: new Date().toISOString()
        };

        await AnalyzeJob.findOneAndUpdate(
            { jobId },
            {
                status: 'completed',
                progress: 100,
                results: finalResults,
                completedAt: new Date(),
                processedFiles,
                stage: 'completed',
                subText: 'Analysis completed successfully',
                currentStep: 'Completed'
            }
        );

        logger.info(`Financial job completed: ${jobId}`, {
            totalFiles,
            processedFiles,
            resultKeys: Object.keys(analysisResult || {})
        });

    } catch (error) {
        logger.error(`Financial job failed: ${jobId}`, {
            error: error.message,
            stack: error.stack
        });

        try {
            await AnalyzeJob.findOneAndUpdate(
                { jobId },
                {
                    status: 'failed',
                    error: error.message,
                    completedAt: new Date(),
                    stage: 'failed',
                    subText: `Analysis failed: ${error.message}`,
                    currentStep: 'Error occurred'
                }
            );
        } catch (dbError) {
            logger.error('Failed to update job status in DB:', dbError);
        }

        throw error;
    }
}

module.exports = { processFinancialJob, updateJobStatus };
