import express from "express";
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from "../../controllers/notification/notification.controller.js";
import { authMiddleware } from "../../middlewares/auth/auth.middleware.js";

const Router = express.Router();

// Yêu cầu xác thực token cho toàn bộ route phía dưới
Router.use(authMiddleware);

// Danh sách Endpoints
Router.get("/", getNotifications);
Router.get("/unread-count", getUnreadCount);
Router.patch("/read-all", markAllAsRead);
Router.patch("/:id/read", markAsRead);
Router.delete("/:id", deleteNotification);

export const NotificationRouter = Router;