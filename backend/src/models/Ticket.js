const mongoose = require('mongoose');
const { TICKET_PRIORITIES, TICKET_STATUSES } = require('../utils/constants');

const stageHistoryEntrySchema = new mongoose.Schema(
  {
    previousStatus: {
      type: String,
    },
    newStatus: {
      type: String,
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const ticketSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: Object.values(TICKET_PRIORITIES),
      default: TICKET_PRIORITIES.MEDIUM,
    },
    status: {
      type: String,
      enum: Object.values(TICKET_STATUSES),
      default: TICKET_STATUSES.NEW,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    stageHistory: [stageHistoryEntrySchema],
    aiSuggestion: {
      type: String,
    },
    slaDeadline: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

ticketSchema.index({ status: 1 });
ticketSchema.index({ assignedTo: 1 });
ticketSchema.index({ createdAt: -1 });
ticketSchema.index({ priority: 1 });

ticketSchema.virtual('slaBreached').get(function () {
  if (!this.slaDeadline) return false;
  if (this.status === TICKET_STATUSES.CLOSED) return false;
  return new Date() > this.slaDeadline;
});

module.exports = {
  Ticket: mongoose.model('Ticket', ticketSchema),
};

