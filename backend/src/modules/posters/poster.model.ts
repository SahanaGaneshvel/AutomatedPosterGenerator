import mongoose, { Schema, Document, Types } from "mongoose";

export type PosterStatus =
    | "draft"
    | "pending_approval"
    | "approved"
    | "published"
    | "generated";

interface IPosterVersion {
    versionNumber: number;
    canvasState: any;
    createdAt: Date;
}

export interface IPoster extends Document {
    ownerId: Types.ObjectId;
    title: string;
    templateName: string;
    status: PosterStatus;
    canvasState: any;          // full editor state (JSON)
    assets: Types.ObjectId[];  // references to Asset docs
    versions: IPosterVersion[];
    generatedUrl?: string;
    thumbnailUrl?: string;
    orientation?: string;
    style?: { palette?: string; typography?: string };
    vvip?: any;
    guests?: any;
    event?: any;
    sponsors?: any;
    layoutSpec?: any;
    exports?: Record<string, string>;
    createdAt: Date;
    updatedAt: Date;
}

const PosterVersionSchema = new Schema<IPosterVersion>(
    {
        versionNumber: { type: Number, required: true },
        canvasState: { type: Schema.Types.Mixed, required: true },
        createdAt: { type: Date, default: Date.now }
    },
    { _id: false }
);

const PosterSchema = new Schema<IPoster>(
    {
        ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        title: { type: String, required: true },
        templateName: { type: String, required: true },
        status: {
            type: String,
            enum: ["draft", "pending_approval", "approved", "published", "generated"],
            default: "draft"
        },
        canvasState: { type: Schema.Types.Mixed, required: true },
        assets: [{ type: Schema.Types.ObjectId, ref: "Asset" }],
        versions: { type: [PosterVersionSchema], default: [] },
        generatedUrl: { type: String },
        thumbnailUrl: { type: String },
        orientation: { type: String },
        style: { type: Schema.Types.Mixed },
        vvip: { type: Schema.Types.Mixed },
        guests: { type: Schema.Types.Mixed },
        event: { type: Schema.Types.Mixed },
        sponsors: { type: Schema.Types.Mixed },
        layoutSpec: { type: Schema.Types.Mixed },
        exports: { type: Schema.Types.Mixed }
    },
    { timestamps: true }
);

export const Poster = mongoose.model<IPoster>("Poster", PosterSchema);
