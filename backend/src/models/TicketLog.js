const mongoose = require('mongoose');

// ActivityLog captures every important ticket lifecycle event for auditability.
const activityLogSchema = new mongoose.Schema(
  {
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ticket',
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: ['CREATED', 'ASSIGNED', 'STATUS_CHANGED'],
      required: true,
    },
    previousStatus: {
      type: String,
    },
    newStatus: {
      type: String,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
  }
);

module.exports = {
  ActivityLog: mongoose.model('ActivityLog', activityLogSchema),
};

