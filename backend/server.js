require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/authRoutes');
const ticketRoutes = require('./src/routes/ticketRoutes');
const aiRoutes = require('./src/routes/aiRoutes');
const { notFound, errorHandler } = require('./src/middleware/errorHandler');
const { User, ROLES } = require('./src/models/User');
dotenv.config();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/ai', aiRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const ensureDefaultAdmin = async () => {
  const existingAdmin = await User.findOne({ role: ROLES.ADMIN });
  if (!existingAdmin) {
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@company.com',
      password: 'Admin@1234',
      role: ROLES.ADMIN,
    });
    console.log('Default admin user created:', admin.email);
  } else {
    console.log('Admin user already exists:', existingAdmin.email);
  }
};

const start = async () => {
  await connectDB();
  await ensureDefaultAdmin();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

