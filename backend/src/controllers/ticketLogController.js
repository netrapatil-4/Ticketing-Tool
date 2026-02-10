const { ActivityLog } = require('../models/TicketLog');

// GET /api/tickets/:id/logs
// Returns the activity history for a ticket in chronological order.
const getTicketLogs = async (req, res, next) => {
  try {
    const { id: ticketId } = req.params;

    const logs = await ActivityLog.find({ ticketId })
      .populate('performedBy', 'name email role')
      .sort({ timestamp: 1 });

    res.json(logs);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTicketLogs,
};

