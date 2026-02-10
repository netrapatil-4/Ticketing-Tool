const { Ticket } = require('../models/Ticket');
const { ActivityLog } = require('../models/TicketLog');
const {
  ROLES,
  TICKET_STATUSES,
  TICKET_PRIORITIES,
  SLA_HOURS,
} = require('../utils/constants');

const buildAiSuggestion = (description) => {
  const text = description.toLowerCase();
  if (text.includes('server')) {
    return 'AI Suggestion: Check server logs for recent errors and restarts.';
  }
  if (text.includes('payment')) {
    return 'AI Suggestion: Verify payment gateway status and recent transaction logs.';
  }
  if (text.includes('login')) {
    return 'AI Suggestion: Check authentication logs and verify user account status.';
  }
  return 'AI Suggestion: Collect detailed steps to reproduce, check recent deployments, and review related service health dashboards.';
};

// Compute SLA deadline based on ticket priority.
const calculateSlaDeadline = (priority) => {
  const effectivePriority =
    priority && Object.values(TICKET_PRIORITIES).includes(priority)
      ? priority
      : TICKET_PRIORITIES.MEDIUM;

  const hours = SLA_HOURS[effectivePriority] || SLA_HOURS[TICKET_PRIORITIES.MEDIUM];
  const now = new Date();
  return new Date(now.getTime() + hours * 60 * 60 * 1000);
};

// Shape ticket for API responses, deriving SLA breach flag dynamically.
const toResponse = (ticketDoc) => {
  const ticket = ticketDoc.toJSON ? ticketDoc.toJSON() : ticketDoc;
  return {
    ...ticket,
    slaBreached: ticket.slaBreached,
  };
};

// Centralised workflow rules for status transitions based on role.
// This isolates business rules from the controller wiring.
const validateTransition = ({
  role,
  currentStatus,
  nextStatus,
  isAssignedToUser,
}) => {
  // Requesters can never change status
  if (role === ROLES.REQUESTER) {
    return {
      ok: false,
      message: 'Requesters are not allowed to change ticket status',
    };
  }

  if (role === ROLES.AGENT) {
    if (!isAssignedToUser) {
      return {
        ok: false,
        message: 'You can only change status of tickets assigned to you',
      };
    }

    // Agent workflow: Assigned -> InProgress -> Resolved
    if (
      currentStatus === TICKET_STATUSES.ASSIGNED &&
      nextStatus === TICKET_STATUSES.IN_PROGRESS
    ) {
      return { ok: true };
    }

    if (
      currentStatus === TICKET_STATUSES.IN_PROGRESS &&
      nextStatus === TICKET_STATUSES.RESOLVED
    ) {
      return { ok: true };
    }

    return {
      ok: false,
      message:
        'Invalid status transition for agent. Allowed: Assigned -> InProgress, InProgress -> Resolved',
    };
  }

  if (role === ROLES.ADMIN) {
    // Special rule: reopening Closed is only allowed to Assigned
    if (currentStatus === TICKET_STATUSES.CLOSED) {
      if (
        nextStatus !== TICKET_STATUSES.CLOSED &&
        nextStatus !== TICKET_STATUSES.ASSIGNED
      ) {
        return {
          ok: false,
          message: 'Closed tickets may only be reopened by admin to Assigned status',
        };
      }
      return { ok: true };
    }

    // Admin can move Resolved -> Closed and override any other stage if needed
    return { ok: true };
  }

  return { ok: false, message: 'Unsupported role for status transition' };
};

// POST /api/tickets
const createTicket = async (req, res, next) => {
  try {
    const { title, description, priority, aiSuggestion: clientSuggestion } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    const aiSuggestion = clientSuggestion || buildAiSuggestion(description);
    const slaDeadline = calculateSlaDeadline(priority);

    const ticket = await Ticket.create({
      title,
      description,
      priority: priority || TICKET_PRIORITIES.MEDIUM,
      status: TICKET_STATUSES.NEW,
      createdBy: req.user.id,
      assignedTo: null,
      aiSuggestion,
      slaDeadline,
      stageHistory: [
        {
          previousStatus: null,
          newStatus: TICKET_STATUSES.NEW,
          changedBy: req.user.id,
        },
      ],
    });

    await ActivityLog.create({
      ticketId: ticket._id,
      action: 'CREATED',
      performedBy: req.user.id,
      previousStatus: null,
      newStatus: ticket.status,
    });

    res.status(201).json(toResponse(ticket));
  } catch (error) {
    next(error);
  }
};

// GET /api/tickets
const getTickets = async (req, res, next) => {
  try {
    const { status, priority, page = 1, limit = 10 } = req.query;
    const query = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;

    // Role-based visibility
    if (req.user.role === ROLES.REQUESTER) {
      query.createdBy = req.user.id;
    } else if (req.user.role === ROLES.AGENT) {
      query.$or = [{ assignedTo: req.user.id }, { assignedTo: null }];
    } // Admin sees all

    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const [itemsRaw, total] = await Promise.all([
      Ticket.find(query)
        .populate('createdBy', 'name email role')
        .populate('assignedTo', 'name email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Ticket.countDocuments(query),
    ]);

    const items = itemsRaw.map(toResponse);

    res.json({
      items,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tickets/:id
const getTicketById = async (req, res, next) => {
  try {
    const ticketDoc = await Ticket.findById(req.params.id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');

    if (!ticketDoc) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const ticket = ticketDoc.toJSON();

    const isRequester =
      ticket.createdBy && ticket.createdBy._id?.toString() === req.user.id.toString();
    const isAssigned =
      ticket.assignedTo && ticket.assignedTo._id?.toString() === req.user.id.toString();
    const isUnassigned = !ticket.assignedTo;

    if (req.user.role === ROLES.REQUESTER && !isRequester) {
      return res.status(403).json({ message: 'Forbidden: cannot view this ticket' });
    }

    if (req.user.role === ROLES.AGENT && !(isAssigned || isUnassigned)) {
      return res.status(403).json({ message: 'Forbidden: cannot view this ticket' });
    }

    res.json(toResponse(ticketDoc));
  } catch (error) {
    next(error);
  }
};

// PATCH /api/tickets/:id/assign
const assignToSelf = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Only New tickets can be assigned by an Agent; Admins can also take ownership
    if (ticket.status !== TICKET_STATUSES.NEW) {
      return res
        .status(400)
        .json({ message: 'Only tickets in New status can be assigned' });
    }

    if (req.user.role !== ROLES.AGENT && req.user.role !== ROLES.ADMIN) {
      return res.status(403).json({ message: 'Only agents or admins can assign tickets' });
    }

    if (ticket.assignedTo && ticket.assignedTo.toString() !== req.user.id.toString()) {
      return res
        .status(400)
        .json({ message: 'Ticket is already assigned to another agent' });
    }

    const previousStatus = ticket.status;

    ticket.assignedTo = req.user.id;
    ticket.status = TICKET_STATUSES.ASSIGNED;
    ticket.stageHistory.push({
      previousStatus,
      newStatus: ticket.status,
      changedBy: req.user.id,
    });

    await ActivityLog.create({
      ticketId: ticket._id,
      action: 'ASSIGNED',
      performedBy: req.user.id,
      previousStatus,
      newStatus: ticket.status,
    });

    await ticket.save();

    res.json(toResponse(ticket));
  } catch (error) {
    next(error);
  }
};

// PATCH /api/tickets/:id/status
const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    if (!Object.values(TICKET_STATUSES).includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const isAssignedToUser =
      ticket.assignedTo && ticket.assignedTo.toString() === req.user.id.toString();

    const previousStatus = ticket.status;

    const { ok, message } = validateTransition({
      role: req.user.role,
      currentStatus: previousStatus,
      nextStatus: status,
      isAssignedToUser,
    });

    if (!ok) {
      return res.status(400).json({ message });
    }

    ticket.status = status;

    if (ticket.status !== previousStatus) {
      ticket.stageHistory.push({
        previousStatus,
        newStatus: ticket.status,
        changedBy: req.user.id,
      });

      await ActivityLog.create({
        ticketId: ticket._id,
        action: 'STATUS_CHANGED',
        performedBy: req.user.id,
        previousStatus,
        newStatus: ticket.status,
      });
    }

    await ticket.save();
    res.json(toResponse(ticket));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTicket,
  getTickets,
  getTicketById,
  assignToSelf,
  updateStatus,
};

