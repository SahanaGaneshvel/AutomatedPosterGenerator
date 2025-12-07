import { Job } from 'bullmq';
import axios from 'axios';
import mongoose from 'mongoose';

const MODEL_SERVICE_URL = process.env.MODEL_SERVICE_URL || 'http://localhost:8000';

// Simple Poster Schema for status updates
const PosterSchema = new mongoose.Schema({
    status: String,
    generatedUrl: String,
    layoutSpec: Object,
    exports: Object
});
const Poster = mongoose.model('Poster', PosterSchema);

export const posterGenerationWorker = async (job: Job) => {
    const { posterId, type, ...data } = job.data;
    console.log(`Processing job ${job.id} for poster ${posterId} (Type: ${type || 'generate'})`);

    try {
        // 1. Update status to processing
        await Poster.findByIdAndUpdate(posterId, { status: 'processing' });

        let result;
        if (type === 'refine') {
            // Call Refine Endpoint
            console.log('Calling Model Service (Refine)...');
            const response = await axios.post(`${MODEL_SERVICE_URL}/refine-poster`, {
                posterId,
                prompt: data.prompt,
                currentLayout: data.currentLayout,
                style: data.style,
                event: data.event
            });
            result = response.data;

            // Update Poster with new layout
            await Poster.findByIdAndUpdate(posterId, {
                status: 'generated', // Back to generated
                layoutSpec: result.layout,
                // If we re-rendered, update generatedUrl too
                // generatedUrl: result.poster.compositedUrl 
            });
        } else {
            // Standard Generation
            console.log('Calling Model Service (Generate)...');
            console.log('Job data received:', JSON.stringify(job.data, null, 2));

            // Construct payload with all required fields
            const payload = {
                posterId,
                templateId: data.templateId,
                orientation: data.orientation,
                style: data.style,
                vvip: data.vvip || null,
                guests: data.guests || [],
                event: data.event,
                sponsors: data.sponsors || {},
                outputs: data.outputs
            };

            console.log('Model Service Payload:', JSON.stringify(payload, null, 2));
            const response = await axios.post(`${MODEL_SERVICE_URL}/generate-poster`, payload);
            result = response.data;

            // Update Poster with results
            await Poster.findByIdAndUpdate(posterId, {
                status: 'generated',
                generatedUrl: result.poster.compositedUrl,
                layoutSpec: result.layout,
                exports: result.poster.exports
            });
        }

        console.log(`Job for poster ${posterId} completed successfully.`);
        return result;

    } catch (error: any) {
        console.error('Error processing job:', error.message);

        // Update status to failed
        await Poster.findByIdAndUpdate(posterId, { status: 'failed' });

        throw error;
    }
};
