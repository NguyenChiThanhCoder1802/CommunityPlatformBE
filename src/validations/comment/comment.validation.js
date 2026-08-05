import { StatusCodes } from 'http-status-codes';
import ApiError from '../../utils/apiError/apiError.js';

export const commentValidation = {
    createComment(req, res, next) {
        const { content } = req.body;

        if (!content || !content.trim()) {
            return next(new ApiError(StatusCodes.BAD_REQUEST, 'Nội dung bình luận không được để trống'));
        }

        if (content.length > 2000) {
            return next(new ApiError(StatusCodes.BAD_REQUEST, 'Bình luận quá dài (tối đa 2000 ký tự)'));
        }

        next();
    },

    updateComment(req, res, next) {
        const { content } = req.body;

        if (!content || !content.trim()) {
            return next(new ApiError(StatusCodes.BAD_REQUEST, 'Nội dung bình luận không được để trống'));
        }

        next();
    }
};