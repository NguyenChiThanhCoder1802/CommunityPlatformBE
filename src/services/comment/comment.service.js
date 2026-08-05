import Comment from '../../models/comment.model.js';
import Post from '../../models/post.model.js';
import { StatusCodes } from 'http-status-codes';
import ApiError from '../../utils/apiError/apiError.js';

const buildPagination = (page, limit, total) => ({
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0
});

export const commentService = {
    /**
     * Tạo comment mới, hỗ trợ reply (parentCommentId)
     */
    async createComment(userId, postId, payload = {}) {
        const content = typeof payload.content === 'string' ? payload.content.trim() : '';
        const { parentCommentId } = payload;

        if (!content) {
            throw new ApiError(StatusCodes.BAD_REQUEST, 'Nội dung bình luận không được để trống');
        }

        const post = await Post.findOne({ _id: postId, status: 'active' });
        if (!post) {
            throw new ApiError(StatusCodes.NOT_FOUND, 'Bài viết không tồn tại hoặc đã bị ẩn/xóa');
        }

        let parentComment = null;
        if (parentCommentId) {
            parentComment = await Comment.findOne({
                _id: parentCommentId,
                post: postId,
                status: 'active'
            });

            if (!parentComment) {
                throw new ApiError(StatusCodes.NOT_FOUND, 'Bình luận gốc không tồn tại');
            }
        }

        const comment = await Comment.create({
            post: postId,
            author: userId,
            content,
            parentComment: parentComment ? parentComment._id : null
        });

        post.commentsCount += 1;
        await post.save();

        if (parentComment) {
            parentComment.repliesCount += 1;
            await parentComment.save();
        }

        return Comment.findById(comment._id).populate('author', 'name avatar');
    },

    /**
     * Lấy danh sách comment gốc (top-level) của 1 bài viết
     */
    async getComments(postId, query = {}) {
        const page = Number(query.page) || 1;
        const limit = Math.min(Number(query.limit) || 10, 50);
        const skip = (page - 1) * limit;

        const filter = {
            post: postId,
            parentComment: null,
            status: 'active'
        };

        const [comments, total] = await Promise.all([
            Comment.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate('author', 'name avatar'),
            Comment.countDocuments(filter)
        ]);

        return {
            comments,
            pagination: buildPagination(page, limit, total)
        };
    },

    /**
     * Lấy danh sách reply của 1 comment
     */
    async getReplies(commentId, query = {}) {
        const page = Number(query.page) || 1;
        const limit = Math.min(Number(query.limit) || 10, 50);
        const skip = (page - 1) * limit;

        const filter = {
            parentComment: commentId,
            status: 'active'
        };

        const [replies, total] = await Promise.all([
            Comment.find(filter)
                .sort({ createdAt: 1 })
                .skip(skip)
                .limit(limit)
                .populate('author', 'name avatar'),
            Comment.countDocuments(filter)
        ]);

        return {
            replies,
            pagination: buildPagination(page, limit, total)
        };
    },

    /**
     * Sửa comment - chỉ chủ comment mới được sửa
     */
    async updateComment(userId, commentId, payload = {}) {
        const comment = await Comment.findOne({
            _id: commentId,
            status: 'active'
        });

        if (!comment) {
            throw new ApiError(StatusCodes.NOT_FOUND, 'Không tìm thấy bình luận');
        }

        if (comment.author.toString() !== userId.toString()) {
            throw new ApiError(StatusCodes.FORBIDDEN, 'Bạn không có quyền sửa bình luận này');
        }

        const content = typeof payload.content === 'string' ? payload.content.trim() : '';
        if (!content) {
            throw new ApiError(StatusCodes.BAD_REQUEST, 'Nội dung bình luận không được để trống');
        }

        comment.content = content;
        await comment.save();
        await comment.populate('author', 'name avatar');

        return comment;
    },

    /**
     * Xóa comment (soft delete) - chỉ chủ comment hoặc chủ bài viết được xóa
     */
    async deleteComment(userId, commentId) {
        const comment = await Comment.findOne({
            _id: commentId,
            status: 'active'
        });

        if (!comment) {
            throw new ApiError(StatusCodes.NOT_FOUND, 'Không tìm thấy bình luận');
        }

        const post = await Post.findById(comment.post);

        const isCommentOwner = comment.author.toString() === userId.toString();
        const isPostOwner = post && post.author.toString() === userId.toString();

        if (!isCommentOwner && !isPostOwner) {
            throw new ApiError(StatusCodes.FORBIDDEN, 'Bạn không có quyền xóa bình luận này');
        }

        comment.status = 'deleted';
        await comment.save();

        if (post) {
            post.commentsCount = Math.max(0, post.commentsCount - 1);
            await post.save();
        }

        if (comment.parentComment) {
            await Comment.findByIdAndUpdate(comment.parentComment, {
                $inc: { repliesCount: -1 }
            });
        }

        return true;
    }
};