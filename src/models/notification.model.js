import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: [
        "friend_request",  // Gửi lời mời kết bạn
        "friend_accept",   // Chấp nhận lời mời kết bạn
        "reaction",        // Bày tỏ cảm xúc bài viết
        "comment",         // Bình luận bài viết
        "reply_comment",   // Trả lời bình luận
        "new_post",
      ],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    // Lưu vết target để Client điều hướng (postId, commentId, v.v.)
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      default: null,
    },
    comment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Notification", notificationSchema);