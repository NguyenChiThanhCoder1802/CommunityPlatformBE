import mongoose from "mongoose";

const reactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: [
        "like",
        "love",
        "care",
        "haha",
        "wow",
        "sad",
        "angry",
      ],
      default: "like",
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Một user chỉ được reaction 1 lần trên 1 bài viết
 */
reactionSchema.index(
  {
    user: 1,
    post: 1,
  },
  {
    unique: true,
  }
);

export default mongoose.model("Reaction", reactionSchema);