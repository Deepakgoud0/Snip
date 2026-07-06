import { Schema, model, type InferSchemaType } from "mongoose";

// One document per redirect — the raw event stream that analytics aggregates over.
const clickSchema = new Schema(
  {
    code: { type: String, required: true, index: true },
    referrer: { type: String, default: "direct" }, // hostname or "direct"
    device: { type: String, default: "unknown" }, // mobile | tablet | desktop
    browser: { type: String, default: "unknown" },
  },
  { timestamps: true },
);

export type Click = InferSchemaType<typeof clickSchema>;
export const ClickModel = model("Click", clickSchema);
