import { Schema, Types } from "mongoose";

import { TakoProjectDB } from "../../../plugins/mongoose";

const MANGA_CHANGE_REQUEST_STATUSES = ["PENDING", "PROCESSING", "APPROVED", "REJECTED"] as const;

interface IMangaChangeRequest {
  manga: Types.ObjectId;
  group: Types.ObjectId;
  requester: Types.ObjectId;
  changes: Record<string, unknown>;
  reason?: string | null;
  status: (typeof MANGA_CHANGE_REQUEST_STATUSES)[number];
  reviewedBy?: Types.ObjectId | null;
  reviewedAt?: Date | null;
  reviewNote?: string | null;
}

const mangaChangeRequestSchema = new Schema<IMangaChangeRequest>(
  {
    manga: { type: Schema.Types.ObjectId, ref: "Manga", required: true, index: true },
    group: { type: Schema.Types.ObjectId, ref: "Group", required: true, index: true },
    requester: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    changes: { type: Schema.Types.Mixed, required: true },
    reason: { type: String, required: false, trim: true, maxlength: 1000 },
    status: { type: String, enum: MANGA_CHANGE_REQUEST_STATUSES, default: "PENDING", index: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },
    reviewNote: { type: String, default: null, trim: true, maxlength: 1000 },
  },
  { timestamps: true },
);

mangaChangeRequestSchema.index(
  { manga: 1, group: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: "PENDING" } },
);

const MangaChangeRequestModel = TakoProjectDB.model<IMangaChangeRequest>("MangaChangeRequest", mangaChangeRequestSchema);

export { MangaChangeRequestModel };
export type { IMangaChangeRequest };
