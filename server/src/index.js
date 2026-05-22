import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { syncDb } from './db/db.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { errorHandler } from './middleware/error.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable Cross-Origin requests
app.use(cors({
  origin: '*', // Allow all origins for simplicity in local development
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routing mounts
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Global Error Handler
app.use(errorHandler);

// Initialize DB and launch server
const startServer = async () => {
  console.log('🔄 Initializing database layers...');
  await syncDb();
  
  app.listen(PORT, () => {
    console.log(`🚀 Premium E-Commerce API running at http://localhost:${PORT}`);
  });
};

startServer();
