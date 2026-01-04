import mongoose, { Schema, Document, Types } from "mongoose";

export interface ITemplate extends Document {
    name: string;
    category?: string;
    description?: string;
    thumbnailUrl?: string;
    defaultConfig: any;      // layout config JSON
    tags: string[];
    createdBy?: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const TemplateSchema = new Schema<ITemplate>(
    {
        name: { type: String, required: true, unique: true },
        category: { type: String },
        description: { type: String },
        thumbnailUrl: { type: String },
        defaultConfig: { type: Schema.Types.Mixed, required: true },
        tags: { type: [String], default: [] },
        createdBy: { type: Schema.Types.ObjectId, ref: "User" }
    },
    { timestamps: true }
);

export const Template = mongoose.model<ITemplate>("Template", TemplateSchema);
