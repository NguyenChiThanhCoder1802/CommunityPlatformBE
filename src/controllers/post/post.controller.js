import { StatusCodes } from 'http-status-codes';
import { postService } from '../../services/post/post.service.js';

const createPost = async (req, res, next) => {
    try {
        // Truyền thêm req.files xuống Service
        const post = await postService.createPost(req.user.id, req.body, req.files);
        res.status(StatusCodes.CREATED).json({
            message: 'Đăng bài thành công',
            data: post
        });
    } catch (error) {
        next(error);
    }
};

const getPosts = async (req, res, next) => {
    try {
        const result = await postService.getPosts(req.user.id, req.query);
        res.status(StatusCodes.OK).json({
            message: 'Lấy danh sách bài viết thành công',
            data: result
        });
    } catch (error) {
        next(error);
    }
};

const getPostById = async (req, res, next) => {
    try {
        const post = await postService.getPostById(req.user.id, req.params.postId);
        res.status(StatusCodes.OK).json({
            message: 'Lấy bài viết thành công',
            data: post
        });
    } catch (error) {
        next(error);
    }
};

const updatePost = async (req, res, next) => {
    try {
        // Truyền thêm req.files xuống Service
        const post = await postService.updatePost(req.user.id, req.params.postId, req.body, req.files);
        res.status(StatusCodes.OK).json({
            message: 'Cập nhật bài viết thành công',
            data: post
        });
    } catch (error) {
        next(error);
    }
};

const getMyPosts = async (req, res, next) => {
    try {
        const result = await postService.getMyPosts(req.user.id, req.query);
        res.status(StatusCodes.OK).json({
            message: "Lấy bài viết của tôi thành công",
            data: result
        });
    } catch (err) {
        next(err);
    }
};

const getUserPosts = async (req, res, next) => {
    try {
        const result = await postService.getUserPosts(
            req.params.userId,
            req.query
        );

        res.status(StatusCodes.OK).json({
            message: "Lấy bài viết người dùng thành công",
            data: result
        });
    } catch (err) {
        next(err);
    }
};

const getLatestPosts = async (req, res, next) => {
    try {
        const result = await postService.getLatestPosts(req.query);

        res.status(StatusCodes.OK).json({
            message: "Lấy bảng tin thành công",
            data: result
        });
    } catch (err) {
        next(err);
    }
};

const toggleLikePost = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { postId } = req.params;
        const { type } = req.body;
        console.log('type', type);
        const result = await postService.toggleLikePost(userId, postId, type);
        
        res.status(StatusCodes.OK).json({
            message: result.isLiked ? 'Thả cảm xúc thành công' : 'Bỏ cảm xúc thành công',
            data: result
        });
    } catch (error) {
        next(error);
    }
};
const getPostLikes = async (req, res, next) => {
    try {
        const { postId } = req.params;
        const result = await postService.getPostLikes(postId, req.query);
        res.status(StatusCodes.OK).json({
            message: 'Lấy danh sách người thích bài viết thành công',
            data: result
        });
    } catch (error) {
        next(error);
    }
};


const deletePost = async (req, res, next) => {
    try {
        await postService.deletePost(req.user.id, req.params.postId);
        res.status(StatusCodes.OK).json({
            message: 'Xóa bài viết thành công'
        });
    } catch (error) {
        next(error);
    }
};

export const PostController = {
    createPost,
    getLatestPosts,
    getMyPosts,
    getUserPosts,
    getPostById,
    updatePost,
    deletePost,
    toggleLikePost,
    getPosts,
    getPostLikes
};