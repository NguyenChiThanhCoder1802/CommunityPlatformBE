import express from 'express';
import { UserController } from '../../controllers/user/user.controller.js';
import { authMiddleware } from '../../middlewares/auth/auth.middleware.js';

const Router = express.Router();

Router.use(authMiddleware);


Router.get('/search', UserController.searchUsers);

export const userRouter = Router;