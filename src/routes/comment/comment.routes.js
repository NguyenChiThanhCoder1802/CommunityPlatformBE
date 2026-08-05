import express from 'express';
import { CommentController } from '../../controllers/comment/comment.controller.js';
import { commentValidation } from '../../validations/comment/comment.validation.js';
import { authMiddleware } from '../../middlewares/auth/auth.middleware.js';

const Router = express.Router();

Router.use(authMiddleware);

// Sửa / xóa 1 comment cụ thể
Router.put('/:commentId', commentValidation.updateComment, CommentController.updateComment);
Router.delete('/:commentId', CommentController.deleteComment);

// Lấy reply của 1 comment
Router.get('/:commentId/replies', CommentController.getReplies);

export const commentRouter = Router;