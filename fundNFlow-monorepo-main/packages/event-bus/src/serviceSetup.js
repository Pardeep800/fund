const EventBus = require('./eventBus');
const ServiceCommunicator = require('./serviceCommunicator');

class ServiceSetup {
  constructor() {
    this.eventBus = new EventBus();
    this.communicator = new ServiceCommunicator();
    this.isInitialized = false;
  }

  async initialize(redisUrl, serviceConfig = {}) {
    try {
      await this.eventBus.connect(redisUrl);
      
      if (serviceConfig.services) {
        for (const [name, config] of Object.entries(serviceConfig.services)) {
          this.communicator.registerService(name, config.baseUrl, config.options);
        }
      }

      this.isInitialized = true;
      console.log('Service setup initialized successfully');
    } catch (error) {
      console.error('Service setup initialization failed:', error);
      throw error;
    }
  }

  getEventBus() {
    if (!this.isInitialized) {
      throw new Error('Service setup not initialized');
    }
    return this.eventBus;
  }

  getCommunicator() {
    if (!this.isInitialized) {
      throw new Error('Service setup not initialized');
    }
    return this.communicator;
  }

  async cleanup() {
    if (this.eventBus) {
      await this.eventBus.disconnect();
    }
    this.isInitialized = false;
  }
}

module.exports = ServiceSetup;
