import { Router } from "express";
import { Template } from "./template.model";

export const templateRouter = Router();

// GET /api/templates
templateRouter.get("/", async (_req, res, next) => {
    try {
        const templates = await Template.find().lean();
        res.json(templates);
    } catch (err) {
        next(err);
    }
});

// POST /api/templates
templateRouter.post("/", async (req, res, next) => {
    try {
        const tpl = await Template.create(req.body);
        res.status(201).json(tpl);
    } catch (err) {
        next(err);
    }
});
