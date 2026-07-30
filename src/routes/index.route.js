import express from "express";
import { authRouter } from "./auth/auth.route.js";
import { friendRouter } from "./friend/friend.route.js";
import { profileRouter } from "./profile/profile.route.js";
import { conversationRouter } from "./conversation/conversation.route.js";
const Router = express.Router();

Router.use("/auth", authRouter);
Router.use("/friends", friendRouter);
Router.use("/profiles", profileRouter);
Router.use("/conversations", conversationRouter);

export const APIS = Router;