import { Schema, Types } from "mongoose";
import { TakoProjectDB } from "../../../plugins/mongoose";

interface IChapterReaction {
  chapter: Types.ObjectId;
  user: Types.ObjectId;
  reaction: "LIKE" | "DISLIKE";
}

const chapterReactionSchema = new Schema<IChapterReaction>(
  {
    chapter: { type: Schema.Types.ObjectId, ref: "Chapter", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reaction: { type: String, enum: ["LIKE", "DISLIKE"], required: true },
  },
  { timestamps: true },
);
chapterReactionSchema.index({ chapter: 1, user: 1 }, { unique: true });

const ChapterReactionModel = TakoProjectDB.model<IChapterReaction>("ChapterReaction", chapterReactionSchema);
export { ChapterReactionModel };
