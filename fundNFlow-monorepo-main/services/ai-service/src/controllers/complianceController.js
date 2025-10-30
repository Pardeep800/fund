const mime = require('mime-types');
const pdfParse = require('pdf-parse');
const { encryptAesGcm, sha256 } = require('../services/encryption');
const { anonymize } = require('../services/anonymizer');
const { uploadEncrypted } = require('../services/azureBlob');
const { chatCompletion } = require('../services/azureOpenAI');
const { getSecret } = require('../services/kv');
const { response } = require('@fundnflow/utils');
const { log } = require('../services/audit');

async function uploadAndAnalyze(req, res, next) {
    try {
        const userId = req.user?.sub || req.user?.userId || 'unknown';
        if (!req.file) return res.status(400).json(response.error('file is required', 400));

        const buf = req.file.buffer;
        const fileHash = sha256(buf);
        const contentType = req.file.mimetype || mime.lookup(req.file.originalname) || 'application/octet-stream';

        const encKey = await getSecret(process.env.DATA_ENCRYPTION_KEY_NAME);
        const encrypted = encryptAesGcm(buf, encKey);

        const container = process.env.AZURE_BLOB_CONTAINER || 'secure-docs';
        const blobName = `${userId}/${Date.now()}_${req.file.originalname}.enc`;
        const url = await uploadEncrypted(container, blobName, encrypted, contentType, { filehash: fileHash });

        await log(userId, 'DOCUMENT_UPLOAD', url, { fileHash, contentType });

        let text = '';
        if (contentType === 'application/pdf' || req.file.originalname.toLowerCase().endsWith('.pdf')) {
            const parsed = await pdfParse(buf);
            text = parsed.text || '';
        }

        const anonymized = anonymize(text);

        const model = process.env.AZURE_OPENAI_DEPLOYMENT;
        const messages = [
            { role: 'system', content: 'You are an SME credit underwriter.' },
            { role: 'user', content: anonymized }
        ];
        const aiResult = await chatCompletion(model, messages);

        const resultBuffer = Buffer.from(JSON.stringify(aiResult));
        const encryptedResult = encryptAesGcm(resultBuffer, encKey);
        const resultBlob = `${userId}/${Date.now()}_analysis.json.enc`;
        const resultUrl = await uploadEncrypted(container, resultBlob, encryptedResult, 'application/json', { source: url });

        await log(userId, 'DOCUMENT_ANALYZED', resultUrl, { fileHash });

        res.json(response.success({ documentUrl: url, resultUrl }, 'Processed'));
    } catch (e) {
        next(e);
    }
}

module.exports = { uploadAndAnalyze };


