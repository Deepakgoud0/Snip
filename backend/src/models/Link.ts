import { Schema, model, type InferSchemaType } from "mongoose";

const linkSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, index: true },
    url: { type: String, required: true },
    clicks: { type: Number, default: 0 },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true },
);

export type Link = InferSchemaType<typeof linkSchema>;
export const LinkModel = model("Link", linkSchema);
