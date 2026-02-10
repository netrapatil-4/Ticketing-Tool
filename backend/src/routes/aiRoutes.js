const express = require('express');
const { suggest } = require('../controllers/aiController');
const { authenticateUser } = require('../middleware/auth');

const router = express.Router();

// AI suggestion is available only to authenticated internal users.
router.use(authenticateUser);

router.post('/suggest', suggest);

module.exports = router;

