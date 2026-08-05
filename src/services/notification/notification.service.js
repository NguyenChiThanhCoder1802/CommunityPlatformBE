import Notification from "../../models/notification.model.js";

/**
 * Tạo và gửi thông báo Real-time
 * @param {Object} io - Instance của Socket.io
 * @param {Object} params - Dữ liệu thông báo
 */
export const createAndSendNotification = async (io, { sender, receiver, type, message, post = null, comment = null }) => {
  try {
    // Không tự gửi thông báo cho chính mình (VD: Tự like/comment bài mình)
    if (String(sender) === String(receiver)) return null;

    // 1. Lưu vào Database
    let notification = await Notification.create({
      sender,
      receiver,
      type,
      message,
      post,
      comment,
    });

    // Populate thông tin người gửi để Client hiển thị avatar/tên người tác động
    notification = await notification.populate("sender", "name avatar username");

    // 2. Bắn Socket Realtime tới Room của Receiver
    if (io) {
      io.to(`user:${receiver}`).emit("new_notification", notification);
    }

    return notification;
  } catch (error) {
    console.error("Error in createAndSendNotification:", error);
    throw error;
  }
};

/**
 * Lấy danh sách thông báo của User (Phân trang)
 */
export const getUserNotifications = async (userId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find({ receiver: userId })
      .populate("sender", "name avatar username")
      .populate("post", "_id content images")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments({ receiver: userId }),
    Notification.countDocuments({ receiver: userId, isRead: false }),
  ]);

  return {
    notifications,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    unreadCount,
  };
};

/**
 * Đếm số thông báo chưa đọc
 */
export const getUnreadNotificationCount = async (userId) => {
  return await Notification.countDocuments({ receiver: userId, isRead: false });
};

/**
 * Đánh dấu 1 thông báo là đã đọc
 */
export const markNotificationAsRead = async (notificationId, userId) => {
  return await Notification.findOneAndUpdate(
    { _id: notificationId, receiver: userId },
    { isRead: true },
    { new: true }
  ).populate("sender", "name avatar username");
};

/**
 * Đánh dấu TẤT CẢ thông báo là đã đọc
 */
export const markAllNotificationsAsRead = async (userId) => {
  return await Notification.updateMany(
    { receiver: userId, isRead: false },
    { isRead: true }
  );
};

/**
 * Xóa 1 thông báo
 */
export const deleteNotificationById = async (notificationId, userId) => {
  return await Notification.findOneAndDelete({
    _id: notificationId,
    receiver: userId,
  });
};