import { handleChat, initChatEventListeners } from "./chat.socket.js";
import { handleNotification, initNotificationEventListeners } from "./notification.socket.js";
import { jwtVerify, signAccessToken } from "../utils/auth/jwt.js";

export default function initSocket(io, onlineUsers = new Map()) {
  // Lắng nghe Event toàn cục từ Service
  initChatEventListeners(io, onlineUsers);
  initNotificationEventListeners(io);
  io.use((socket, next) => {
    let accessToken =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization;

    const refreshToken =
      socket.handshake.auth?.refreshToken ||
      socket.handshake.headers?.["x-refresh-token"];

    if (!accessToken) {
      console.error("Socket Auth Fail: Thiếu Token");
      return next(new Error("Unauthorized: MISSING_TOKEN"));
    }

    if (accessToken.startsWith("Bearer ")) {
      accessToken = accessToken.split(" ")[1];
    }

    try {
      const decoded = jwtVerify(accessToken);
      const userId = decoded.id || decoded._id;

      socket.user = { ...decoded, id: userId, _id: userId };
      socket.userId = userId.toString();
      return next();
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        if (refreshToken) {
          try {
            const decodedRefresh = jwtVerify(refreshToken, true);
            const userId = decodedRefresh.id || decodedRefresh._id;

            const newAccessToken = signAccessToken({
              id: userId,
              role: decodedRefresh.role,
            });

            socket.user = { ...decodedRefresh, id: userId, _id: userId };
            socket.userId = userId.toString();

            socket.emit("token_refreshed", { accessToken: newAccessToken });
            return next();
          } catch (refreshErr) {
            console.error("Socket Auth Fail: Refresh Token không hợp lệ/hết hạn");
            return next(new Error("Unauthorized: REFRESH_TOKEN_EXPIRED"));
          }
        }

        console.error("Socket Auth Fail: Access Token hết hạn & Không có Refresh Token");
        return next(new Error("Unauthorized: TOKEN_EXPIRED"));
      }

      console.error("Socket Auth Fail: Invalid Token", error.message);
      return next(new Error("Unauthorized: INVALID_TOKEN"));
    }
  });

  io.on("connection", (socket) => {
    socket.emit("connected", { status: "ok", socketId: socket.id });

    if (socket.userId) {
      const userSockets = onlineUsers.get(socket.userId) || new Set();
      userSockets.add(socket.id);
      onlineUsers.set(socket.userId, userSockets);
      socket.join(`user:${socket.userId}`);
    }

    socket.on("join_conversation", (data) => {
      const convId = typeof data === "object" ? data?.conversationId : data;
      if (convId) {
        socket.join(convId.toString());
      }
    });

    socket.on("leave_conversation", (data) => {
      const convId = typeof data === "object" ? data?.conversationId : data;
      if (convId) {
        socket.leave(convId.toString());
      }
    });

    handleChat(io, socket, onlineUsers);
    handleNotification(io, socket, onlineUsers);

    socket.on("disconnect", () => {
      if (socket.userId) {
        const userSockets = onlineUsers.get(socket.userId);
        if (userSockets) {
          userSockets.delete(socket.id);
          if (userSockets.size === 0) {
            onlineUsers.delete(socket.userId);
          }
        }
      }
    });
  });
}