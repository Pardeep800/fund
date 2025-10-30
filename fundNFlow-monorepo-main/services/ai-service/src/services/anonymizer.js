function anonymize(text) {
    if (!text) return '';
    let t = text;
    t = t.replace(/\b([A-Z]{5}[0-9]{4}[A-Z])\b/gi, 'PAN_XXXX');
    t = t.replace(/\b(\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1})\b/gi, 'GSTIN_XXXX');
    t = t.replace(/\b\d{9,18}\b/g, 'ACCT_XXXX');
    t = t.replace(/\b\d{10}\b/g, 'MOBILE_XXXX');
    t = t.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, 'EMAIL_XXXX');
    return t;
}

module.exports = { anonymize };


