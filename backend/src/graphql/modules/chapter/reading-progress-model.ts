import { Schema, Types } from "mongoose";
import { TakoProjectDB } from "../../../plugins/mongoose";

interface IChapterReadingProgress {
  user: Types.ObjectId;
  chapter: Types.ObjectId;
  dayKey: string;
  pageSeconds: number[];
  activePage: number;
  maxPage: number;
  activeSeconds: number;
  lastActivityAt: Date;
  revision: number;
  expiresAt: Date;
  rewardedAt?: Date | null;
}

const readingProgressSchema = new Schema<IChapterReadingProgress>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  chapter: { type: Schema.Types.ObjectId, ref: "Chapter", required: true },
  dayKey: { type: String, required: true },
  pageSeconds: { type: [Number], required: true },
  activePage: { type: Number, required: true },
  maxPage: { type: Number, required: true },
  activeSeconds: { type: Number, default: 0, required: true },
  lastActivityAt: { type: Date, required: true },
  revision: { type: Number, default: 0, required: true },
  expiresAt: { type: Date, required: true },
  rewardedAt: { type: Date, default: null },
}, { timestamps: true });
readingProgressSchema.index({ user: 1, chapter: 1, dayKey: 1 }, { unique: true });
readingProgressSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const ChapterReadingProgressModel = TakoProjectDB.model<IChapterReadingProgress>("ChapterReadingProgress", readingProgressSchema);
export { ChapterReadingProgressModel };
