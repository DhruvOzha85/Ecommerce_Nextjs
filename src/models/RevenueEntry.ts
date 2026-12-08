import mongoose, { type Document, type Model, Schema } from "mongoose";

export type RevenueEntryType = "SALE" | "REFUND";

export interface IRevenueEntry {
  order: mongoose.Types.ObjectId;
  type: RevenueEntryType;
  amount: number;
  createdAt: Date;
}

export interface IRevenueEntryDocument extends IRevenueEntry, Document {}

const RevenueEntrySchema = new Schema<IRevenueEntryDocument>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    type: {
      type: String,
      enum: ["SALE", "REFUND"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      validate: {
        validator: function (val: number) {
          const doc = this as { type?: string };
          if (doc?.type === "SALE") return val > 0;
          if (doc?.type === "REFUND") return val < 0;
          return val !== 0;
        },
        message: "SALE amount must be positive and REFUND amount must be negative",
      },
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
  }
);

RevenueEntrySchema.index({ order: 1, type: 1 }, { unique: true });

const RevenueEntryModel: Model<IRevenueEntryDocument> =
  (mongoose.models.RevenueEntry as Model<IRevenueEntryDocument>) ||
  mongoose.model<IRevenueEntryDocument>("RevenueEntry", RevenueEntrySchema);

export default RevenueEntryModel;
