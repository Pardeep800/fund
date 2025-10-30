const AuditMiddleware = {
  createAuditLog: (action, performedBy, details = {}) => {
    return {
      action,
      performedBy,
      timestamp: new Date(),
      details: JSON.stringify(details),
      ipAddress: details.ipAddress || 'unknown'
    };
  },

  logAction: async (eventBus, action, performedBy, details = {}) => {
    try {
      const auditLog = AuditMiddleware.createAuditLog(action, performedBy, details);
      
      await eventBus.publish('audit.action.performed', {
        ...auditLog,
        service: details.service || 'unknown'
      });
    } catch (error) {
      console.error('Failed to log audit action:', error);
    }
  },

  middleware: (eventBus) => {
    return (req, res, next) => {
      const originalSend = res.send;
      
      res.send = function(data) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          AuditMiddleware.logAction(eventBus, req.method, req.user?.id, {
            endpoint: req.path,
            ipAddress: req.ip,
            userAgent: req.get('User-Agent'),
            service: 'document-service'
          });
        }
        
        originalSend.call(this, data);
      };
      
      next();
    };
  }
};

module.exports = AuditMiddleware;
