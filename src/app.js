require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();
app.use(helmet());

const origins = (process.env.CORS_ORIGIN || '*').split(',').map(item => item.trim());
app.use(cors({
  origin: origins.includes('*') ? '*' : origins,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS']
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', async (req, res) => {
  try {
    await require('./config/database').query('SELECT 1');
    res.status(200).json({ success: true, status: 'healthy', database: 'connected' });
  } catch (err) {
    res.status(503).json({ success: false, status: 'unhealthy', database: 'disconnected' });
  }
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/assignments', require('./routes/assignmentRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
