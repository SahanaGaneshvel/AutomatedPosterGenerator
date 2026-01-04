import dotenv from 'dotenv';
import { Worker } from 'bullmq';
import mongoose from 'mongoose';
import { posterGenerationWorker } from './queues/poster-generation.worker';

dotenv.config();

const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379');
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/poster-generator';

// Connect to MongoDB with retry logic
const connectMongoDB = async (retries = 5, delay = 5000) => {
    for (let i = 0; i < retries; i++) {
        try {
            await mongoose.connect(MONGO_URI, {
                serverSelectionTimeoutMS: 10000,
            });
            console.log('✅ Worker connected to MongoDB');
            return;
        } catch (err: any) {
            console.error(`Worker MongoDB connection attempt ${i + 1}/${retries} failed:`, err.message);
            if (i < retries - 1) {
                console.log(`Retrying in ${delay / 1000} seconds...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            } else {
                console.error('❌ Worker failed to connect to MongoDB after', retries, 'attempts');
            }
        }
    }
};

// Connect to MongoDB first, then start worker
connectMongoDB().then(() => {
    // Start Worker only after MongoDB is connected
    const worker = new Worker('poster-generation', posterGenerationWorker, {
        connection: {
            host: REDIS_HOST,
            port: REDIS_PORT,
        },
    });

    worker.on('ready', () => {
        console.log('✅ Worker is ready and waiting for jobs');
    });

    worker.on('active', (job) => {
        console.log(`🔄 Job ${job.id} is now active`);
    });

    worker.on('completed', (job) => {
        console.log(`✅ Job ${job.id} completed!`);
    });

    worker.on('failed', (job, err) => {
        console.error(`❌ Job ${job?.id} failed: ${err.message}`);
        if (err.stack) {
            console.error('Stack trace:', err.stack);
        }
    });

    worker.on('error', (err) => {
        console.error('❌ Worker error:', err);
    });

    console.log(`🚀 Worker started, listening for jobs on queue 'poster-generation'`);
    console.log(`📡 Redis connection: ${REDIS_HOST}:${REDIS_PORT}`);
}).catch((err) => {
    console.error('❌ Failed to start worker due to MongoDB connection error:', err);
    process.exit(1);
});
