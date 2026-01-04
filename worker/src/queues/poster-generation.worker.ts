import { Job } from 'bullmq';
import axios from 'axios';
import mongoose from 'mongoose';

const MODEL_SERVICE_URL = process.env.MODEL_SERVICE_URL || 'http://localhost:8000';

// Simple Poster Schema for status updates
const PosterSchema = new mongoose.Schema({
    status: String,
    generatedUrl: String,
    layoutSpec: Object,
    exports: Object,
    orientation: String
});
const Poster = mongoose.model('Poster', PosterSchema);

export const posterGenerationWorker = async (job: Job) => {
    const { posterId, type, ...data } = job.data;
    console.log(`Processing job ${job.id} for poster ${posterId} (Type: ${type || 'generate'})`);

    try {
        // 1. Update status to processing
        await Poster.findByIdAndUpdate(posterId, { status: 'processing' });

        // Get API key from job data or environment variable
        const geminiApiKey = data.geminiApiKey || process.env.GEMINI_API_KEY || null;

        let result;
        if (type === 'refine') {
            // Call Refine Endpoint
            console.log('Calling Model Service (Refine)...');
            console.log('Refine data:', JSON.stringify({ posterId, prompt: data.prompt, hasLayout: !!data.currentLayout }, null, 2));

            // Get poster to get orientation
            const poster = await Poster.findById(posterId).lean();
            const orientation = (poster as any)?.orientation || data.orientation || "portrait";

            try {
                const response = await axios.post(`${MODEL_SERVICE_URL}/refine-poster`, {
                    posterId,
                    prompt: data.prompt,
                    currentLayout: data.currentLayout,
                    style: data.style,
                    event: data.event,
                    vvip: data.vvip,
                    sponsors: data.sponsors,
                    orientation: orientation,
                    geminiApiKey: geminiApiKey
                }, { timeout: 60000 }); // 60 second timeout

                result = response.data;
                console.log('✅ Refine response received:', { hasLayout: !!result.layout, hasPoster: !!result.poster });

                // Update Poster with new layout and re-rendered image
                await Poster.findByIdAndUpdate(posterId, {
                    status: 'generated', // Back to generated
                    layoutSpec: result.layout,
                    generatedUrl: result.poster?.compositedUrl || result.poster?.main_url, // Update with new rendered image
                    exports: result.poster?.exports
                });
                console.log('✅ Poster updated with refined layout and image');
            } catch (err: any) {
                console.error('❌ Error in refine endpoint:', {
                    message: err.message,
                    response: err.response?.data,
                    status: err.response?.status
                });
                throw err;
            }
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
                outputs: data.outputs,
                geminiApiKey: geminiApiKey
            };

            console.log('Model Service Payload:', JSON.stringify(payload, null, 2));
            const response = await axios.post(`${MODEL_SERVICE_URL}/generate-poster`, payload);
            result = response.data;

            console.log(`[WORKER] Model service returned success for poster ${posterId}`);
            console.log(`[WORKER] Result compositedUrl: ${result.poster.compositedUrl}`);

            const updatedPoster = await Poster.findByIdAndUpdate(posterId, {
                status: 'generated',
                generatedUrl: result.poster.compositedUrl,
                layoutSpec: result.layout,
                exports: result.poster.exports
            }, { new: true });

            if (!updatedPoster) {
                console.error(`[WORKER ERROR] Failed to update poster ${posterId} in database`);
            } else {
                console.log(`[WORKER] Poster ${posterId} updated successfully in DB. Status: ${updatedPoster.status}, generatedUrl: ${updatedPoster.generatedUrl}`);
            }
        }

        console.log(`Job for poster ${posterId} completed successfully.`);
        return result;

    } catch (error: any) {
        const errorDetails = {
            jobId: job.id,
            posterId: posterId,
            type: type || 'generate',
            errorMessage: error.message,
            errorStack: error.stack,
            responseData: error.response?.data,
            responseStatus: error.response?.status,
            responseStatusText: error.response?.statusText,
            requestUrl: error.config?.url,
            requestMethod: error.config?.method
        };

        console.error('❌ Error processing job:', JSON.stringify(errorDetails, null, 2));

        // Update status to failed with error details
        try {
            await Poster.findByIdAndUpdate(posterId, {
                status: 'failed',
                error: error.message || 'Unknown error'
            });
        } catch (updateErr) {
            console.error('❌ Failed to update poster status:', updateErr);
        }

        throw error;
    }
};
