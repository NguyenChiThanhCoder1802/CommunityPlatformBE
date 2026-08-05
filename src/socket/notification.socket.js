import Notification from "../models/notification.model.js";
import { createAndSendNotification } from "../services/notification/notification.service.js";
import { notificationEventEmitter } from "../events/notificationEvents.js";

// Lắng nghe sự kiện từ Event Emitter và gọi service tạo/phát thông báo
export function initNotificationEventListeners(io) {
  notificationEventEmitter.on("send_notification", async (data) => {
    await createAndSendNotification(io, data);
  });
}

export function handleNotification(io, socket, onlineUsers) {
  // Lắng nghe sự kiện client tự gửi notification
  socket.on("send_notification", async (data) => {
    await createAndSendNotification(io, {
      sender: socket.userId,
      receiver: data.receiver,
      type: data.type,
      message: data.message,
      post: data.post,
      comment: data.comment,
    });
  });

  // Sự kiện đánh dấu thông báo đã đọc
  socket.on("mark_notification_as_read", async (notificationId) => {
    try {
      await Notification.findByIdAndUpdate(notificationId, { isRead: true });
      socket.emit("notification_marked_read", { notificationId });
    } catch (error) {
      console.error("Mark read error:", error);
    }
  });
}