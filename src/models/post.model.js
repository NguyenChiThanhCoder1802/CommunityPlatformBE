import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    content: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    images: [
      {
        type: String,
      },
    ],

    videos: [
      {
        type: String,
      },
    ],

    visibility: {
      type: String,
      enum: ["public", "friends", "private"],
      default: "public",
    },

    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    shareCount: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["active", "deleted", "hidden"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Post", postSchema);