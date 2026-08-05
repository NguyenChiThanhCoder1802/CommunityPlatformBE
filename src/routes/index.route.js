import express from "express";
import { authRouter } from "./auth/auth.route.js";
import { friendRouter } from "./friend/friend.route.js";
import { profileRouter } from "./profile/profile.route.js";
import { conversationRouter } from "./conversation/conversation.route.js";
import { MessageRouter } from "./message/message.route.js";
import { postRouter } from "./post/post.route.js";
import { commentRouter } from "./comment/comment.routes.js";
const Router = express.Router();

Router.use("/auth", authRouter);
Router.use("/friends", friendRouter);
Router.use("/profiles", profileRouter);
Router.use("/conversations", conversationRouter);
Router.use("/messages", MessageRouter);
Router.use("/posts", postRouter);
Router.use("/comments", commentRouter);
export const APIS = Router;