import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { posterRouter } from './modules/posters/poster.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files statically with fallback to static directory
const uploadsDir = path.join(__dirname, '../../uploads');
const staticDir = path.join(__dirname, '../../model-service/static');

// Custom middleware to serve from uploads with fallback to static
app.use('/uploads', (req, res, next) => {
    const filePath = path.join(uploadsDir, req.path);
    // Check if file exists in uploads
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        return res.sendFile(filePath);
    }
    // Fallback to static directory
    const staticFilePath = path.join(staticDir, req.path);
    if (fs.existsSync(staticFilePath) && fs.statSync(staticFilePath).isFile()) {
        return res.sendFile(staticFilePath);
    }
    // File not found in either location
    res.status(404).json({ error: 'File not found' });
});

// Serve model-service static files (poster images) directly
app.use('/static', express.static(staticDir));

// Routes
app.use('/api/posters', posterRouter);

// Root route
app.get('/', (req, res) => {
    res.json({ 
        service: 'Poster Generator Backend API',
        version: '1.0.0',
        endpoints: {
            health: '/health',
            createPoster: 'POST /api/posters',
            getPoster: 'GET /api/posters/:id',
            refinePoster: 'POST /api/posters/:id/refine'
        },
        mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});

// Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'healthy', service: 'backend' });
});

// Database Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/poster-generator';

// Start server even if MongoDB connection fails (it will retry)
app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
});

// Connect to MongoDB with retry logic and SSL handling
const connectMongoDB = async (retries = 5, delay = 5000) => {
    for (let i = 0; i < retries; i++) {
        try {
            // Parse connection string to check if it's Atlas (mongodb+srv)
            const isAtlas = MONGO_URI.includes('mongodb+srv');
            
            // For MongoDB Atlas, ensure the connection string includes SSL/TLS params
            let connectionUri = MONGO_URI;
            if (isAtlas && !connectionUri.includes('retryWrites')) {
                const separator = connectionUri.includes('?') ? '&' : '?';
                connectionUri = `${connectionUri}${separator}retryWrites=true&w=majority`;
            }
            
            await mongoose.connect(connectionUri, {
                serverSelectionTimeoutMS: 15000,
                ...(isAtlas ? {
                    // Atlas-specific options
                    retryWrites: true,
                    w: 'majority',
                    // Explicitly allow TLS
                    tls: true,
                    tlsAllowInvalidCertificates: false,
                    tlsAllowInvalidHostnames: false,
                } : {})
            });
            console.log('✅ Connected to MongoDB');
            return;
        } catch (err: any) {
            console.error(`MongoDB connection attempt ${i + 1}/${retries} failed:`, err.message);
            // Check if it's an SSL/TLS error
            if (err.message.includes('SSL') || err.message.includes('TLS') || err.message.includes('tlsv1')) {
                console.error('SSL/TLS connection error detected. This may be a Node.js compatibility issue.');
                console.error('Try updating Node.js or check your MongoDB Atlas connection string.');
            }
            if (i < retries - 1) {
                console.log(`Retrying in ${delay / 1000} seconds...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            } else {
                console.error('❌ Failed to connect to MongoDB after', retries, 'attempts');
                console.error('The server is running but database operations will fail.');
                console.error('Please check:');
                console.error('1. Your IP is whitelisted in MongoDB Atlas');
                console.error('2. Your connection string is correct');
                console.error('3. Your Node.js version is compatible (try Node.js 18 or 20)');
            }
        }
    }
};

connectMongoDB();
