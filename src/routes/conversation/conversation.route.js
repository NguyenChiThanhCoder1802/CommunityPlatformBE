import express from "express";

import {
  getConversations,
  createConversation,
  getConversation,
  deleteConversation,
} from "../../controllers/conversation/conversation.controller.js";

import { authMiddleware } from "../../middlewares/auth/auth.middleware.js";

import {
  conversationValidation,
} from "../../validations/conversation/conversation.validation.js";

const Router = express.Router();
Router.use(authMiddleware);
// Lấy danh sách conversation
Router.get("/", getConversations);
// Tạo conversation mới
Router.post(
  "/",
  conversationValidation.createConversation,
  createConversation
);

// Lấy chi tiết conversation
Router.get("/:id", getConversation);

// Xóa conversation
Router.delete("/:id", deleteConversation);

export const conversationRouter = Router;