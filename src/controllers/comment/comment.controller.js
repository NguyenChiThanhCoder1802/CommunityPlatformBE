import { StatusCodes } from 'http-status-codes';
import { commentService } from '../../services/comment/comment.service.js';

export const CommentController = {
    async createComment(req, res, next) {
        try {
            const comment = await commentService.createComment(
                req.user.id,
                req.params.postId,
                req.body
            );

            res.status(StatusCodes.CREATED).json({
                message: 'Bình luận thành công',
                data: comment
            });
        } catch (error) {
            next(error);
        }
    },

    async getComments(req, res, next) {
        try {
            const result = await commentService.getComments(req.params.postId, req.query);

            res.status(StatusCodes.OK).json({
                message: 'Lấy danh sách bình luận thành công',
                data: result
            });
        } catch (error) {
            next(error);
        }
    },

    async getReplies(req, res, next) {
        try {
            const result = await commentService.getReplies(req.params.commentId, req.query);

            res.status(StatusCodes.OK).json({
                message: 'Lấy danh sách phản hồi thành công',
                data: result
            });
        } catch (error) {
            next(error);
        }
    },

    async updateComment(req, res, next) {
        try {
            const comment = await commentService.updateComment(
                req.user.id,
                req.params.commentId,
                req.body
            );

            res.status(StatusCodes.OK).json({
                message: 'Cập nhật bình luận thành công',
                data: comment
            });
        } catch (error) {
            next(error);
        }
    },

    async deleteComment(req, res, next) {
        try {
            await commentService.deleteComment(req.user.id, req.params.commentId);

            res.status(StatusCodes.OK).json({
                message: 'Xóa bình luận thành công'
            });
        } catch (error) {
            next(error);
        }
    }
};