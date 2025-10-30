class EventUtils {
  static validateEvent(eventType, eventData) {
    const { EventSchemas } = require('./eventSchemas');
    
    if (!EventSchemas[eventType]) {
      throw new Error(`Unknown event type: ${eventType}`);
    }

    const { error } = EventSchemas[eventType].validate(eventData);
    if (error) {
      throw new Error(`Event validation failed: ${error.details[0].message}`);
    }

    return true;
  }

  static createEvent(type, data, metadata = {}) {
    return {
      type,
      data,
      metadata: {
        timestamp: new Date().toISOString(),
        source: metadata.source || 'unknown',
        version: metadata.version || '1.0',
        ...metadata
      }
    };
  }

  static extractEventInfo(event) {
    return {
      id: event.id,
      type: event.type,
      timestamp: event.timestamp,
      source: event.metadata?.source,
      version: event.metadata?.version
    };
  }
}

module.exports = EventUtils;
