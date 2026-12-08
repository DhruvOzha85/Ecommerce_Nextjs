import mongoose, { type Document, type Model, Schema } from "mongoose";

export interface ICartItem {
  product: mongoose.Types.ObjectId;
  variant?: string;
  quantity: number;
}

export interface ICart {
  user: mongoose.Types.ObjectId;
  items: ICartItem[];
}

export interface ICartDocument extends ICart, Document {
  createdAt: Date;
  updatedAt: Date;
}

const CartItemSchema = new Schema<ICartItem>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    variant: {
      type: String,
      trim: true,
      default: "",
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least 1"],
    },
  },
  { _id: false }
);

const CartSchema = new Schema<ICartDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: {
      type: [CartItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const CartModel: Model<ICartDocument> =
  (mongoose.models.Cart as Model<ICartDocument>) ||
  mongoose.model<ICartDocument>("Cart", CartSchema);

export default CartModel;
