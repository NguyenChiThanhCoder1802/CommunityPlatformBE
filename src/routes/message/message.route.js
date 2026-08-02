import express from "express";
import { messageController } from "../../controllers/message/message.controller.js";
import { messageValidation } from "../../validations/message/message.validation.js";
import { authMiddleware } from "../../middlewares/auth/auth.middleware.js";

const Router = express.Router();

Router.use(authMiddleware);

Router.post("/send", messageValidation.sendMessage, messageController.sendMessage);
Router.get("/:conversationId", messageValidation.getMessages, messageController.getMessages);
Router.patch("/:conversationId/seen", messageController.markAsSeen);

export const MessageRouter = Router;