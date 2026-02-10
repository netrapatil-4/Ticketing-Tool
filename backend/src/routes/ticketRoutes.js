const express = require('express');
const {
  createTicket,
  getTickets,
  getTicketById,
  assignToSelf,
  updateStatus,
} = require('../controllers/ticketController');
const { getTicketLogs } = require('../controllers/ticketLogController');
const { authenticateUser } = require('../middleware/auth');

const router = express.Router();

// All ticket routes require authentication
router.use(authenticateUser);

router.post('/', createTicket);
router.get('/', getTickets);
router.get('/:id', getTicketById);
router.get('/:id/logs', getTicketLogs);
router.patch('/:id/assign', assignToSelf);
router.patch('/:id/status', updateStatus);

module.exports = router;

