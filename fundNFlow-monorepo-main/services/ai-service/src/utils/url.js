function withSas(url) {
    try {
        if (typeof url !== 'string') return url;
        if (url.includes('?sv=') || url.includes('?sig=')) return url;
        const hasQuery = url.includes('?');
        const sasEnv = process.env.AZURE_BLOB_SAS_TOKEN || process.env.AZURE_STORAGE_SAS_TOKEN || process.env.AZURE_CONTAINER_SAS || process.env.AZURE_SAS_TOKEN;
        if (!sasEnv) return url;
        if (hasQuery) {
            const separator = url.includes('?') ? '&' : '?';
            return `${url}${separator}${sasEnv.startsWith('?') ? sasEnv.substring(1) : sasEnv}`;
        }
        const cleaned = sasEnv.startsWith('?') ? sasEnv.substring(1) : sasEnv;
        return `${url}?${cleaned}`;
    } catch (_) {
        return url;
    }
}

function generateSASUrlForBlob(url) {
    if (!url || typeof url !== 'string') return url;
    if (!url.includes('blob.core.windows.net')) return url;
    return withSas(url);
}

module.exports = { withSas, generateSASUrlForBlob };


