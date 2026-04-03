require('dotenv').config();
const express = require('express');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

const app = express();

connectDB();

app.use(express.json());

// Basic rate limiting — 100 requests per 15 minutes per IP.
// Helps keep things sane in production without being too aggressive.
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests — please slow down and try again shortly' },
  })
);

app.use('/api/auth',      require('./routes/auth'));
app.use('/api/users',     require('./routes/users'));
app.use('/api/records',   require('./routes/records'));
app.use('/api/dashboard', require('./routes/dashboard'));

// Simple health check — useful for uptime monitoring or deployment checks
app.get('/health', (_, res) => res.json({ status: 'ok' }));

// Catch-all for routes that don't exist
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Global error handler — logs the stack and returns a clean message
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong on our end' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
