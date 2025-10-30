const { OpenAIClient, AzureKeyCredential } = require('@azure/openai');

function getClient() {
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const key = process.env.AZURE_OPENAI_API_KEY;
    return new OpenAIClient(endpoint, new AzureKeyCredential(key));
}

async function chatCompletion(model, messages) {
    const client = getClient();
    const res = await client.getChatCompletions(model, messages, { temperature: 0.2, responseFormat: { type: 'json_object' } });
    const content = res.choices?.[0]?.message?.content || '{}';
    try { return JSON.parse(content); } catch { return { raw: content }; }
}

module.exports = { chatCompletion };


