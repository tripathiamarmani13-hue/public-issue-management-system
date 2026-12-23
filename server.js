/**
 * server.js
 * Main entry point for the Public Issue Management System.
 *
 * Technology Stack:
 * - Express.js for HTTP server & REST API routes
 * - express-session for server-side session authentication
 * - Local JSON files in /data for storage
 * - Local /uploads folder for complaint & resolution photographs
 */

const path = require('path');
const express = require('express');
const session = require('express-session');
const { securityHeaders } = require('./middleware/auth');
const { seedDatabase } = require('./utils/seed');

const authRoutes = require('./routes/auth');
const publicRoutes = require('./routes/public');
const complaintRoutes = require('./routes/complaints');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

// Trust reverse proxy headers (required for HTTPS session cookies on Render)
app.set('trust proxy', 1);

// Seed local JSON files and required folders on startup
seedDatabase();

// Apply lightweight security headers to all responses
app.use(securityHeaders);

// Parse JSON and URL-encoded request bodies
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Session middleware (for local demo; use a persistent store in production)
app.use(
  session({
    name: 'civicsense.sid',
    secret: process.env.SESSION_SECRET || 'civic-sense-local-demo-session-secret-2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true, // Prevents client-side JS from reading session cookie
      sameSite: 'lax', // Mitigates CSRF attacks
      secure: process.env.COOKIE_SECURE === 'true',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  })
);

// Serve static frontend files from /public
app.use(express.static(path.join(__dirname, 'public')));

// Serve uploaded photographs safely from /uploads
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'), {
    dotfiles: 'ignore',
    index: false
  })
);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint (useful for hosting platforms)
app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok', time: new Date().toISOString() });
});

// Return JSON 404 for unknown API endpoints
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found.' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[server error]', err.message);
  if (req.path.startsWith('/api')) {
    return res.status(500).json({
      success: false,
      message: 'An unexpected server error occurred. Please try again.'
    });
  }
  return res.status(500).send('Internal Server Error');
});

app.listen(PORT, HOST, () => {
  console.log('====================================================');
  console.log('  Public Issue Management System (CivicSense Demo)  ');
  console.log(`  Listening on:       http://${HOST}:${PORT}`);
  console.log(`  Local browser URL:  http://localhost:${PORT}`);
  console.log('  Demo Admin Login:   admin@civicsense.local');
  console.log('  Demo Admin Pass:    Admin@123');
  console.log('====================================================');
});
