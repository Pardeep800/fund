const pdfParse = require('pdf-parse');
const Logger = require('@fundnflow/logger');

const logger = new Logger('ai-parser');

async function parsePdfBuffer(buffer) {
    const result = await pdfParse(buffer);
    const text = (result && result.text) ? result.text : '';
    return text.trim();
}

module.exports = { parsePdfBuffer };


