const { DefaultAzureCredential } = require('@azure/identity');
const { SecretClient } = require('@azure/keyvault-secrets');

function getKvClient() {
    const url = process.env.AZURE_KEY_VAULT_URL;
    const credential = new DefaultAzureCredential();
    return new SecretClient(url, credential);
}

async function getSecret(name) {
    const client = getKvClient();
    const secret = await client.getSecret(name);
    return secret.value;
}

module.exports = { getSecret };


