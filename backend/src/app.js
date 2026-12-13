const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');
const authRoutes = require('./routes/authRoutes');

const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const staffRoutes = require('./routes/staffRoutes');
const reportRoutes = require('./routes/reportRoutes');
const { errorMiddleware } = require('./middleware/errorMiddleware');
const { authLimiter, apiLimiter } = require('./middleware/rateLimiter');

const app = express();
app.use('/uploads/payment-proofs', (req,res)=>res.sendStatus(404));
if (process.env.LOCAL_REST_URL) {
  app.use('/uploads/product-images', express.static(path.join(process.env.UPLOAD_DIR || '/app/uploads','product-images'), { dotfiles: 'deny', setHeaders(res) { res.setHeader('X-Content-Type-Options', 'nosniff'); } }));
}

app.use('/uploads', (req,res)=>res.sendStatus(404));
// Gzip compression for faster responses
app.use(compression());

// Security headers
app.use(helmet());

// CORS configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim())
  : ['http://localhost:5173', 'http://localhost:3000', 'https://cafe-ordering-system-project.vercel.app'];

const corsOptions = {
  origin: function (origin, callback) {
    // allow requests with no origin (like mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);
    // allow explicit configured origins
    if (allowedOrigins.indexOf(origin) !== -1) {
      return callback(null, true);
    }
    // during local development allow any localhost:port origin
    try {
      const url = new URL(origin);
      if (url.hostname === 'localhost' || url.hostname.endsWith('.localhost')) return callback(null, true);
    } catch (e) {
      // ignore parse errors and fall through to default deny
    }
    return callback(new Error('CORS policy: Origin not allowed'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With'],
  credentials: false,
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));

// General rate limiter for all API routes
app.use('/api/', apiLimiter);

// Apply stricter rate limiting to auth routes
app.use('/api/auth/login', authLimiter);

app.use(express.json({ limit: '10kb' })); // Limit body size for security

// Backward compatibility - redirect /api/* to /api/v1/*
// Skip rewrite when the path already starts with /v1 to avoid duplicating /v1 (e.g. /api/v1/...)
app.use('/api', (req, res, next) => {
  // req.path is the path relative to the mount point ('/api')
  if (req.path && req.path.startsWith('/v1')) {
    return next();
  }
  const newPath = `/api/v1${req.path}`;
  req.url = newPath;
  next();
});

// API Version 1 Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/staff', staffRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/shipping', require('./routes/shippingRoutes'));

// Debug routes (connectivity checks)
// Mount debug routes under both /api/debug and /api/v1/debug so they remain
// accessible after the /api -> /api/v1 rewrite. These are intended for
// operational checks only and can be removed in production.



// API Documentation endpoint
app.get('/api/docs', (req, res) => {
  res.sendFile(path.join(__dirname, 'docs', 'openapi.yaml'));
});

// Serve the frontend production build (if present)
const frontendDist = path.join(__dirname, '..', '..', 'frontend', 'dist');
app.use(express.static(frontendDist));

// Serve index.html for any non-API route (SPA support)
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error Handling Middleware
app.use(errorMiddleware);

module.exports = app;
