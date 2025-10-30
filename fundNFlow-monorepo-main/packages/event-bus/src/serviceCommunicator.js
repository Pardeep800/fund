const axios = require('axios');

class ServiceCommunicator {
  constructor() {
    this.services = new Map();
  }

  registerService(name, baseUrl, options = {}) {
    this.services.set(name, {
      baseUrl,
      timeout: options.timeout || 5000,
      retries: options.retries || 3,
      ...options
    });
  }

  async callService(serviceName, endpoint, options = {}) {
    const service = this.services.get(serviceName);
    if (!service) {
      throw new Error(`Service ${serviceName} not registered`);
    }

    const config = {
      method: options.method || 'GET',
      url: `${service.baseUrl}${endpoint}`,
      timeout: service.timeout,
      ...options
    };

    try {
      const response = await axios(config);
      return response.data;
    } catch (error) {
      console.error(`Service call failed for ${serviceName}:`, error.message);
      throw error;
    }
  }

  async publishToService(serviceName, event) {
    try {
      await this.callService(serviceName, '/events', {
        method: 'POST',
        data: event
      });
    } catch (error) {
      console.error(`Failed to publish event to ${serviceName}:`, error.message);
    }
  }
}

module.exports = ServiceCommunicator;
