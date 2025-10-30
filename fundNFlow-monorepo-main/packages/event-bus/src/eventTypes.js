const DOCUMENT_EVENTS = {
  UPLOADED: 'document.uploaded',
  PROCESSED: 'document.processed',
  DELETED: 'document.deleted',
  ARCHIVED: 'document.archived',
  RESTORED: 'document.restored'
};

const USER_EVENTS = {
  CREATED: 'user.created',
  UPDATED: 'user.updated',
  DELETED: 'user.deleted'
};

const PROJECT_EVENTS = {
  CREATED: 'project.created',
  UPDATED: 'project.updated',
  DELETED: 'project.deleted'
};

const NOTIFICATION_EVENTS = {
  EMAIL_SENT: 'notification.email.sent',
  SMS_SENT: 'notification.sms.sent',
  PUSH_SENT: 'notification.push.sent'
};

const AUDIT_EVENTS = {
  ACTION_PERFORMED: 'audit.action.performed',
  ACCESS_GRANTED: 'audit.access.granted',
  ACCESS_DENIED: 'audit.access.denied'
};

module.exports = {
  DOCUMENT_EVENTS,
  USER_EVENTS,
  PROJECT_EVENTS,
  NOTIFICATION_EVENTS,
  AUDIT_EVENTS
};
