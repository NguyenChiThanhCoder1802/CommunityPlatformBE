import { messageService } from "../services/message/message.service.js";
import { chatEventEmitter } from "../events/chatEvents.js";
import { getUserSocketIds } from "../utils/socket/socketStore.js";

const getAuthenticatedUserId = (socket) => {
  return socket.user?.id || socket.user?._id || socket.userId;
};

// Lắng nghe sự kiện WebSocket trực tiếp từ Client
export function handleChat(io, socket, onlineUsers) {
  socket.on("send_message", async (data) => {
    try {
      const senderId = getAuthenticatedUserId(socket);
      const { receiver, content, conversationId } = data;

      if (!senderId || (!receiver && !conversationId) || !content) {
        return;
      }

      // Lưu DB thông qua Service (Service sẽ tự kích hoạt chatEventEmitter)
      const { payload } = await messageService.sendMessage(senderId, {
        receiverId: receiver,
        content,
        conversationId,
      });

      // Xác nhận riêng cho người gửi qua WS
      socket.emit("message_sent", payload);
    } catch (error) {
      console.error("send_message error:", error);

      socket.emit("message_error", {
        message: error.message,
      });
    }
  });
}

// Lắng nghe Event từ Service để phát Socket Realtime (cho cả HTTP API lẫn WebSocket)
export function initChatEventListeners(io, onlineUsers) {
  chatEventEmitter.on("message_created", ({ payload, conversation, receiverId }) => {
    if (!io) return;

    const roomName = conversation._id.toString();

    // 1. Phát tin nhắn cho toàn bộ người dùng trong Room này
    io.to(roomName).emit("receive_message", payload);

    // 2. Gửi thông báo đẩy nếu người nhận đang online
    if (onlineUsers) {
      const targetReceiverId =
        receiverId ||
        (typeof payload.receiver === "object"
          ? payload.receiver?._id
          : payload.receiver);

      const receiverSockets = getUserSocketIds(
        onlineUsers,
        targetReceiverId?.toString()
      );

      if (receiverSockets && receiverSockets.length > 0) {
        receiverSockets.forEach((socketId) => {
          io.to(socketId).emit("new_message_notification", payload);
        });
      }
    }
  });
}