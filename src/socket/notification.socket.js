import Notification from "../models/notification.model.js";

export function handleNotification(io, socket, onlineUsers) {
  socket.on("send_notification", async (data) => {
    try {
      const notification = await Notification.create(data);
      const receiverSocketIds = onlineUsers.get(String(data.receiver));

      if (receiverSocketIds) {
        for (const socketId of receiverSocketIds) {
          io.to(socketId).emit("new_notification", notification);
        }
      }
    } catch (error) {
      console.error("Socket send_notification error:", error);
    }
  });
}