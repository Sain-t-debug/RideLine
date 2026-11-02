/**
 * Audit Logger Utility
 * Records operational changes made by staff (admin or assigned driver).
 */

const AuditLog = require('../models/AuditLog');

const logAuditAction = async ({ userId, action, targetId }) => {
  try {
    await AuditLog.create({
      user: userId,
      action,
      targetId: targetId ? String(targetId) : null
    });
  } catch (error) {
    // Non-blocking error handling to preserve operational flow while noting logger issue
    console.error('[AuditLog] Error recording audit log:', error.message);
  }
};

module.exports = { logAuditAction };
