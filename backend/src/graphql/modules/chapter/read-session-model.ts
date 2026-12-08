import { Schema, Types } from "mongoose";

import { TakoProjectDB } from "../../../plugins/mongoose";

interface IChapterReadSession {
  user?: Types.ObjectId | null;
  chapter: Types.ObjectId;
  sessionID: string;
  maxPage: number;
  completedAt?: Date | null;
}

const readSessionSchema = new Schema<IChapterReadSession>({
  user: { type: Schema.Types.ObjectId, ref: "User", default: null },
  chapter: { type: Schema.Types.ObjectId, ref: "Chapter", required: true },
  sessionID: { type: String, required: true },
  maxPage: { type: Number, default: 0, required: true },
  completedAt: { type: Date, default: null },
}, { timestamps: true });

readSessionSchema.index({ user: 1, chapter: 1, sessionID: 1 }, { unique: true });

const ChapterReadSessionModel = TakoProjectDB.model<IChapterReadSession>("ChapterReadSession", readSessionSchema);

export { ChapterReadSessionModel };
