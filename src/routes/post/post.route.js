import express from 'express';
import { PostController } from '../../controllers/post/post.controller.js';
import { postValidation } from '../../validations/post/post.validation.js';
import { authMiddleware } from '../../middlewares/auth/auth.middleware.js';
import { upload } from '../../middlewares/upload/upload.middleware.js';

const Router = express.Router();

Router.use(authMiddleware);

// Tạo bài viết (upload tối đa 10 ảnh qua field name 'images')
Router.post(
    "/",
    upload.array('images', 10),
    postValidation.createPost,
    PostController.createPost
);

// Feed
Router.get("/", PostController.getLatestPosts);

// Bài viết của tôi
Router.get("/me", PostController.getMyPosts);

// Bài viết của user khác
Router.get("/user/:userId", PostController.getUserPosts);

// Toggle Like / Unlike bài viết
Router.patch("/:postId/like", PostController.toggleLikePost);

// Chi tiết bài viết
Router.get("/:postId", PostController.getPostById);

// Cập nhật bài viết (upload tối đa 10 ảnh mới)
Router.put(
    "/:postId",
    upload.array('images', 10),
    postValidation.updatePost,
    PostController.updatePost
);

// Xóa bài viết
Router.delete("/:postId", PostController.deletePost);

export const postRouter = Router;