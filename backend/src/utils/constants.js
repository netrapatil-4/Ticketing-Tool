const ROLES = {
  REQUESTER: 'Requester',
  AGENT: 'Agent',
  ADMIN: 'Admin',
};

const ROLE_VALUES = Object.values(ROLES);

const TICKET_PRIORITIES = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
};

const TICKET_STATUSES = {
  NEW: 'New',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'InProgress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
};

const SLA_HOURS = {
  [TICKET_PRIORITIES.HIGH]: 4,
  [TICKET_PRIORITIES.MEDIUM]: 12,
  [TICKET_PRIORITIES.LOW]: 24,
};

module.exports = {
  ROLES,
  ROLE_VALUES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  SLA_HOURS,
};

