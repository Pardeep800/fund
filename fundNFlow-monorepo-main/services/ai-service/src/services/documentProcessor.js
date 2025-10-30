const axios = require('axios');
const { downloadToBuffer } = require('./downloader');
const { parsePdfBuffer } = require('./parser');
const { generateSASUrlForBlob } = require('../utils/url');
const Logger = require('@fundnflow/logger');

const logger = new Logger('ai-document-processor');

async function extractContentFromUrl(fileUrl) {
    try {
        logger.info(`Extracting content from URL: ${fileUrl.substring(0, 100)}...`);

        let finalUrl = fileUrl;
        if (fileUrl.includes('blob.core.windows.net')) {
            finalUrl = generateSASUrlForBlob(fileUrl);
            logger.info('Generated SAS URL for Azure blob access');
        }

        const buffer = await downloadToBuffer(finalUrl);
        const text = await parsePdfBuffer(buffer);

        logger.info(`Extracted ${text.length} characters from document`);
        return text;
    } catch (error) {
        logger.error('Failed to extract content from URL', {
            url: fileUrl.substring(0, 100),
            error: error.message
        });
        throw new Error(`Failed to extract content: ${error.message}`);
    }
}

module.exports = { extractContentFromUrl };
