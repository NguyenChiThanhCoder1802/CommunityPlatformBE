import express from "express";
import { AuthController } from "../../controllers/auth/auth.controller.js";
import { authValidation } from '../../validations/auth/auth.validation.js'


import { authMiddleware,verifyAdmin } from '../../middlewares/auth/auth.middleware.js'
const Router = express.Router();

Router.post("/register",  authValidation.register, AuthController.register);
Router.post("/verify-otp",  authValidation.verifyOtp, AuthController.verifyOtp);
Router.post("/login",  authValidation.login, AuthController.login);
Router.post('/forgot-password', authValidation.forgotPassword, AuthController.forgotPassword);
Router.post('/reset-password', authValidation.resetPassword, AuthController.resetPassword);
Router.get("/users", authMiddleware, verifyAdmin, AuthController.getAllUsers);
Router.get("/me", authMiddleware, AuthController.getMe)
Router.post('/logout', authMiddleware, AuthController.logout)
export const authRouter = Router;