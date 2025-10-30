const ServiceSetup = require('@fundnflow/event-bus').ServiceSetup;
const { AUDIT_EVENTS } = require('@fundnflow/event-bus').EventTypes;

let setup;
let bus;

async function init() {
    if (bus) return bus;
    setup = new ServiceSetup();
    const redisUrl = process.env.REDIS_URI || 'redis://:redis123@redis:6379';
    await setup.initialize(redisUrl);
    bus = setup.getEventBus();
    return bus;
}

async function log(userId, action, resource, metadata) {
    const eb = await init();
    await eb.publish(AUDIT_EVENTS.ACTION_PERFORMED, {
        type: AUDIT_EVENTS.ACTION_PERFORMED,
        payload: { userId, action, resource, metadata }
    });
}

module.exports = { log };


