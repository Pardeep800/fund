const { BlobServiceClient } = require('@azure/storage-blob');

function getBlobServiceClient() {
    const conn = process.env.AZURE_STORAGE_CONNECTION_STRING;
    return BlobServiceClient.fromConnectionString(conn);
}

async function uploadEncrypted(containerName, blobName, buffer, contentType, metadata) {
    const service = getBlobServiceClient();
    const container = service.getContainerClient(containerName);
    await container.createIfNotExists();
    const block = container.getBlockBlobClient(blobName);
    const headers = { blobHTTPHeaders: { blobContentType: contentType } };
    await block.uploadData(buffer, headers);
    if (metadata) await block.setMetadata(metadata);
    return block.url;
}

module.exports = { uploadEncrypted };


