import dotenv from 'dotenv';
import { Worker } from 'bullmq';
import mongoose from 'mongoose';
import { posterGenerationWorker } from './queues/poster-generation.worker';

dotenv.config();

const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379');
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/poster-generator';

// Connect to MongoDB
mongoose
    .connect(MONGO_URI)
    .then(() => console.log('Worker connected to MongoDB'))
    .catch((err) => console.error('Worker MongoDB connection error:', err));

// Start Worker
const worker = new Worker('poster-generation', posterGenerationWorker, {
    connection: {
        host: REDIS_HOST,
        port: REDIS_PORT,
    },
});

worker.on('completed', (job) => {
    console.log(`Job ${job.id} completed!`);
});

worker.on('failed', (job, err) => {
    console.error(`Job ${job?.id} failed: ${err.message}`);
});

console.log('Worker started, listening for jobs...');
