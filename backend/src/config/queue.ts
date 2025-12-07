import { Queue } from 'bullmq';
import { ConnectionOptions } from 'bullmq';

export const redisOptions: ConnectionOptions = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
};

export const POSTER_QUEUE_NAME = 'poster-generation';

export const posterQueue = new Queue(POSTER_QUEUE_NAME, {
    connection: redisOptions,
});
