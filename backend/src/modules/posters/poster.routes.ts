import { Router } from "express";
import { Types } from "mongoose";
import mongoose from "mongoose";
import { Poster } from "./poster.model";
import { AuthenticatedRequest, firebaseAuth } from "../../middleware/firebaseAuth";

export const posterRouter = Router();

// Apply middleware
posterRouter.use(firebaseAuth);

// GET /api/posters (optionally filter by owner)
posterRouter.get("/", async (req, res, next) => {
    try {
        const { ownerId } = req.query;
        const query: any = {};
        if (ownerId) query.ownerId = ownerId;
        const posters = await Poster.find(query).lean();
        res.json(posters);
    } catch (err) {
        next(err);
    }
});

import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { posterQueue, POSTER_QUEUE_NAME } from "../../config/queue";

// Configure Multer
const uploadDir = path.join(__dirname, '../../../../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage });

// POST /api/posters
posterRouter.post("/", upload.fields([
    { name: 'vvipPortrait', maxCount: 1 },
    { name: 'sponsorLogos', maxCount: 5 }
]), async (req: AuthenticatedRequest, res, next) => {
    try {
        // TODO: Enable auth check once frontend sends token
        // if (!req.user?._id) {
        //     return res.status(401).json({ message: "Not authenticated" });
        // }
        // Ensure we always store a valid ObjectId for ownerId
        const ownerId = (req.user?._id && Types.ObjectId.isValid(req.user._id))
            ? new Types.ObjectId(req.user._id)
            : new Types.ObjectId(); // Temporary fallback

        // Process files and convert to URLs
        const PUBLIC_URL = process.env.PUBLIC_URL || 'http://localhost:3001';
        const files = req.files as { [fieldname: string]: Express.Multer.File[] };

        // Convert file paths to accessible URLs
        const vvipUrl = files?.vvipPortrait?.[0]?.filename
            ? `${PUBLIC_URL}/uploads/${files.vvipPortrait[0].filename}`
            : undefined;
        const sponsorUrls = files?.sponsorLogos?.map(f => `${PUBLIC_URL}/uploads/${f.filename}`) || [];

        const parseJson = (field: any) => {
            try { return typeof field === 'string' ? JSON.parse(field) : field; }
            catch (e) { return field; }
        };

        console.log('Received Poster Request Body:', req.body);
        const parsedFormats = parseJson(req.body.formats);
        console.log('Parsed Formats:', parsedFormats);
        console.log('VVIP URL:', vvipUrl);
        console.log('Sponsor URLs:', sponsorUrls);


        // Transform formats object to outputs array
        const transformFormatsToOutputs = (formats: any): string[] => {
            const outputs: string[] = [];
            if (formats?.webPNG) outputs.push('web_png');
            if (formats?.printPDF) outputs.push('print_pdf');
            if (formats?.socialPresets) outputs.push('social_presets');
            // Default to web_png if nothing selected
            return outputs.length > 0 ? outputs : ['web_png'];
        };

        const outputs = transformFormatsToOutputs(parsedFormats);
        console.log('Transformed Outputs:', outputs);

        // Parse sponsors and convert to array format with URLs
        const parsedSponsors = parseJson(req.body.sponsors);
        const sponsorsArray = sponsorUrls.map((url, idx) => ({
            name: parsedSponsors?.sponsorNames?.[idx] || `Sponsor ${idx + 1}`,
            logoUrl: url,
            tier: parsedSponsors?.tier || 'gold'
        }));

        // Check if MongoDB is connected before attempting to save
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({
                message: 'Database connection unavailable. Please try again in a moment.',
                error: 'MongoDB not connected',
                details: 'The database connection is still being established. This may be due to network issues or Node.js compatibility. Please wait a moment and try again.'
            });
        }

        const poster = await Poster.create({
            ownerId: ownerId,
            title: req.body.title || "Untitled Poster",
            templateName: req.body.templateId,
            canvasState: {},
            status: "draft",
            assets: [],
            // Store all input data with URLs
            vvip: vvipUrl ? { ...parseJson(req.body.vvip), portraitUrl: vvipUrl } : parseJson(req.body.vvip),
            guests: parseJson(req.body.guests),
            event: parseJson(req.body.event),
            sponsors: sponsorsArray,
            style: parseJson(req.body.style),
            orientation: req.body.orientation,
            exports: parseJson(req.body.formats)
        });

        // Get API key from request body or environment variable
        const geminiApiKey = req.body.geminiApiKey || process.env.GEMINI_API_KEY || null;

        // Add to Queue with URLs
        // Note: bullmq uses add() with job name as first param, then data
        await posterQueue.add('generate', {
            posterId: poster._id.toString(),
            templateId: req.body.templateId,
            orientation: req.body.orientation,
            style: parseJson(req.body.style),
            vvip: vvipUrl ? { ...parseJson(req.body.vvip), portraitUrl: vvipUrl } : parseJson(req.body.vvip),
            guests: parseJson(req.body.guests),
            event: parseJson(req.body.event),
            sponsors: sponsorsArray,
            outputs: outputs,
            geminiApiKey: geminiApiKey
        });

        console.log(`✅ Added generation job to queue for poster ${poster._id}`);

        res.status(201).json(poster);
    } catch (err: any) {
        console.error('Error creating poster:', err);
        // Provide better error messages
        if (err.name === 'ValidationError') {
            return res.status(400).json({
                message: 'Validation error',
                error: err.message,
                details: err.errors
            });
        }
        if (err.message?.includes('MongoDB') || err.message?.includes('connection')) {
            return res.status(503).json({
                message: 'Database connection error. Please try again in a moment.',
                error: 'MongoDB connection failed'
            });
        }
        res.status(500).json({
            message: err.message || 'Failed to create poster',
            error: 'Internal server error'
        });
    }
});

// GET /api/posters/:id
posterRouter.get("/:id", async (req, res, next) => {
    try {
        const poster = await Poster.findById(req.params.id).lean();
        if (!poster) return res.status(404).json({ message: "Poster not found" });
        res.json(poster);
    } catch (err) {
        next(err);
    }
});

// POST /api/posters/:id/refine
posterRouter.post("/:id/refine", async (req: AuthenticatedRequest, res, next) => {
    try {
        const { prompt } = req.body;
        const poster = await Poster.findById(req.params.id);

        if (!poster) return res.status(404).json({ message: "Poster not found" });

        // Check if poster has been generated
        if (!poster.layoutSpec) {
            return res.status(400).json({
                message: "Cannot refine poster: poster has not been generated yet. Please wait for generation to complete."
            });
        }

        // Get API key from request body or environment variable
        const geminiApiKey = req.body.geminiApiKey || process.env.GEMINI_API_KEY || null;

        // Add refinement job to queue
        // We use a different job name or flag to indicate refinement
        await posterQueue.add('refine', {
            posterId: poster._id.toString(),
            type: 'refine',
            prompt: prompt,
            currentLayout: poster.layoutSpec,
            // Pass other necessary data for re-rendering
            style: poster.style,
            event: poster.event,
            vvip: poster.vvip,
            sponsors: poster.sponsors,
            orientation: poster.orientation,
            geminiApiKey: geminiApiKey
        });

        console.log(`✅ Added refinement job to queue for poster ${poster._id}`);

        res.json({ message: "Refinement started", posterId: poster._id });
    } catch (err) {
        next(err);
    }
});
