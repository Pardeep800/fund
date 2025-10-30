const redis = require('redis');
const { v4: uuidv4 } = require('uuid');

class EventBus {
  constructor() {
    this.publisher = null;
    this.subscriber = null;
    this.isConnected = false;
  }

  async connect(redisUrl) {
    try {
      this.publisher = redis.createClient({ url: redisUrl });
      this.subscriber = redis.createClient({ url: redisUrl });

      await this.publisher.connect();
      await this.subscriber.connect();

      this.isConnected = true;
      console.log('EventBus connected successfully');
    } catch (error) {
      console.error('EventBus connection failed:', error);
      throw error;
    }
  }

  async publish(channel, event) {
    if (!this.isConnected) {
      throw new Error('EventBus not connected');
    }

    const eventData = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      ...event
    };

    await this.publisher.publish(channel, JSON.stringify(eventData));
    console.log(`Event published to ${channel}:`, eventData);
  }

  async subscribe(channel, handler) {
    if (!this.isConnected) {
      throw new Error('EventBus not connected');
    }

    await this.subscriber.subscribe(channel, (message) => {
      try {
        const eventData = JSON.parse(message);
        handler(eventData);
      } catch (error) {
        console.error('Error processing event:', error);
      }
    });

    console.log(`Subscribed to channel: ${channel}`);
  }

  async disconnect() {
    if (this.publisher) {
      await this.publisher.disconnect();
    }
    if (this.subscriber) {
      await this.subscriber.disconnect();
    }
    this.isConnected = false;
    console.log('EventBus disconnected');
  }
}

module.exports = EventBus;
