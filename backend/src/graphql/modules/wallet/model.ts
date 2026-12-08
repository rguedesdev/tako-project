import { Schema, Types } from "mongoose";
import { TakoProjectDB } from "../../../plugins/mongoose";

interface IWalletTransaction {
  key: string;
  type: "CHAPTER_REWARD" | "SHOP_PURCHASE";
  amount: number;
  description: string;
  itemId?: string | null;
  createdAt: Date;
}

interface IUserWallet {
  user: Types.ObjectId;
  encryptedBalance: string;
  revision: number;
  ownedItemIds: string[];
  equipped: { font?: string; fontStyle?: string; fontColor?: string; animation?: string; frame?: string };
  rewardKeys: string[];
  transactions: IWalletTransaction[];
}

const transactionSchema = new Schema<IWalletTransaction>({
  key: { type: String, required: true },
  type: { type: String, enum: ["CHAPTER_REWARD", "SHOP_PURCHASE"], required: true },
  amount: { type: Number, required: true },
  description: { type: String, required: true },
  itemId: { type: String, default: null },
  createdAt: { type: Date, required: true },
}, { _id: false });

const walletSchema = new Schema<IUserWallet>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  encryptedBalance: { type: String, required: true },
  revision: { type: Number, default: 0, required: true },
  ownedItemIds: { type: [String], default: [] },
  equipped: { font: { type: String }, fontStyle: { type: String }, fontColor: { type: String }, animation: { type: String }, frame: { type: String } },
  rewardKeys: { type: [String], default: [] },
  transactions: { type: [transactionSchema], default: [] },
}, { timestamps: true });

const UserWalletModel = TakoProjectDB.model<IUserWallet>("UserWallet", walletSchema);
export { UserWalletModel };
