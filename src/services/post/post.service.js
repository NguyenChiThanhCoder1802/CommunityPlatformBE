import Post from '../../models/post.model.js';
import { StatusCodes } from 'http-status-codes';
import ApiError from '../../utils/apiError/apiError.js';
import { CloudinaryService } from '../../services/upload/cloudinary.service.js';
import Reaction from '../../models/reaction.model.js';
import User from '../../models/user.model.js';
import { createAndSendNotification } from '../notification/notification.service.js';
import { notificationEventEmitter } from '../../events/notificationEvents.js'; // 1. Import EventEmitter
const normalizeStringArray = (value) => {
    if (!Array.isArray(value)) {
        return [];
    }

    return value
        .filter(Boolean)
        .map((item) => String(item).trim())
        .filter(Boolean);
};

const buildPagination = (page, limit, total) => ({
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0
});

export const postService = {
    async getMyPosts(authorId, query = {}) {
        const page = Number(query.page) || 1;
        const limit = Math.min(Number(query.limit) || 10, 50);
        const skip = (page - 1) * limit;

        const filter = {
            author: authorId,
            status: "active"
        };

        const [posts, total] = await Promise.all([
            Post.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate("author", "name avatar"),
            Post.countDocuments(filter)
        ]);

        return {
            posts,
            pagination: buildPagination(page, limit, total)
        };
    },

 
    async createPost(authorId, payload = {}, files = []) {
        const content = typeof payload.content === 'string' ? payload.content.trim() : '';
        let images = normalizeStringArray(payload.images);
        const videos = normalizeStringArray(payload.videos);
        const visibility = payload.visibility || 'public';

        // 1. Xử lý upload file ảnh mới lên Cloudinary nếu có truyền files
        if (files && files.length > 0) {
            const uploadedResults = await CloudinaryService.uploadImages(files, 'community/posts');
            const uploadedUrls = uploadedResults.map((res) => res.url);
            images = [...images, ...uploadedUrls];
        }

        // 2. Validate: Phải có ít nhất nội dung văn bản, ảnh hoặc video
        if (!content && images.length === 0 && videos.length === 0) {
            throw new ApiError(StatusCodes.BAD_REQUEST, 'Bài viết cần có nội dung hoặc ít nhất một ảnh/video');
        }

        const post = await Post.create({
            author: authorId,
            content,
            images,
            videos,
            visibility
        });

        return Post.findById(post._id).populate('author', 'name avatar');
    },

    async getUserPosts(userId, query = {}) {
        const page = Number(query.page) || 1;
        const limit = Math.min(Number(query.limit) || 10, 50);
        const skip = (page - 1) * limit;

        const filter = {
            author: userId,
            status: "active",
            visibility: "public"
        };

        const [posts, total] = await Promise.all([
            Post.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate("author", "name avatar"),
            Post.countDocuments(filter)
        ]);

        return {
            posts,
            pagination: buildPagination(page, limit, total)
        };
    },

    async getLatestPosts(query = {}) {
        const page = Number(query.page) || 1;
        const limit = Math.min(Number(query.limit) || 10, 50);
        const skip = (page - 1) * limit;

        const filter = {
            status: "active",
            visibility: "public"
        };

        const [posts, total] = await Promise.all([
            Post.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate("author", "name avatar"),
            Post.countDocuments(filter)
        ]);

        return {
            posts,
            pagination: buildPagination(page, limit, total)
        };
    },

    async getPosts(authorId, query = {}) {
        const page = Number(query.page) || 1;
        const limit = Math.min(Number(query.limit) || 10, 50);
        const skip = (page - 1) * limit;

        const [posts, total] = await Promise.all([
            Post.find({ author: authorId, status: { $ne: 'deleted' } })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate('author', 'name avatar'),
            Post.countDocuments({ author: authorId, status: { $ne: 'deleted' } })
        ]);

        return {
            posts,
            pagination: buildPagination(page, limit, total)
        };
    },

    async getPostById(authorId, postId) {
        const post = await Post.findOne({
            _id: postId,
            
            status: { $ne: 'deleted' }
        }).populate('author', 'name avatar');

        if (!post) {
            throw new ApiError(StatusCodes.NOT_FOUND, 'Không tìm thấy bài viết');
        }

        return post;
    },

    /**
     * Cập nhật bài viết (Hỗ trợ upload thêm ảnh mới nếu có)
     */
    async updatePost(authorId, postId, payload = {}, files = []) {
        const post = await Post.findOne({
            _id: postId,
            author: authorId,
            status: { $ne: 'deleted' }
        });

        if (!post) {
            throw new ApiError(StatusCodes.NOT_FOUND, 'Không tìm thấy bài viết');
        }

        const allowedFields = ['content', 'images', 'videos', 'visibility', 'status'];

        allowedFields.forEach((field) => {
            if (payload[field] !== undefined) {
                post[field] = field === 'images' || field === 'videos'
                    ? normalizeStringArray(payload[field])
                    : payload[field];
            }
        });

        // Nếu người dùng upload thêm file ảnh mới khi sửa bài
        if (files && files.length > 0) {
            const uploadedResults = await CloudinaryService.uploadImages(files, 'community/posts');
            const uploadedUrls = uploadedResults.map((res) => res.url);
            post.images = [...post.images, ...uploadedUrls];
        }

        const content = typeof post.content === 'string' ? post.content.trim() : '';
        const images = normalizeStringArray(post.images);
        const videos = normalizeStringArray(post.videos);

        if (!content && images.length === 0 && videos.length === 0) {
            throw new ApiError(StatusCodes.BAD_REQUEST, 'Bài viết cần có nội dung hoặc ít nhất một ảnh/video');
        }

        await post.save();
        await post.populate('author', 'name avatar');
        return post;
    },

    async deletePost(authorId, postId) {
        const post = await Post.findOneAndUpdate(
            { _id: postId, author: authorId, status: { $ne: 'deleted' } },
            { status: 'deleted' },
            { new: true }
        );

        if (!post) {
            throw new ApiError(StatusCodes.NOT_FOUND, 'Không tìm thấy bài viết');
        }

        return true;
    },

    async toggleLikePost(userId, postId, type = 'like') {
    const post = await Post.findOne({
        _id: postId,
        status: 'active'
    });

    if (!post) {
        throw new ApiError(StatusCodes.NOT_FOUND, 'Bài viết không tồn tại hoặc đã bị ẩn/xóa');
    }

    const existingReaction = await Reaction.findOne({
        user: userId,
        post: postId
    });

    let isLiked;
    let currentReaction = null;

    if (existingReaction) {
        if (existingReaction.type === type) {
            // Bấm lại đúng reaction cũ -> Bỏ reaction
            await Reaction.deleteOne({ _id: existingReaction._id });
            post.likesCount = Math.max(0, post.likesCount - 1);
            isLiked = false;
        } else {
            // Bấm reaction khác (vd từ 'like' sang 'love') -> Đổi loại reaction
            existingReaction.type = type;
            await existingReaction.save();
            isLiked = true;
            currentReaction = type;
        }
    } else {
        // Chưa reaction -> Tạo mới với type truyền từ client lên
        await Reaction.create({
            user: userId,
            post: postId,
            type: type
        });
        post.likesCount += 1;
        isLiked = true;
        currentReaction = type;
    }

    await post.save();
   if (isLiked && String(post.author) !== String(userId)) {
        const senderUser = await User.findById(userId).select('name');
        const senderName = senderUser ? senderUser.name : 'Ai đó';

        notificationEventEmitter.emit('send_notification', {
            sender: userId,
            receiver: post.author,
            type: 'reaction',
            message: `${senderName} đã bày tỏ cảm xúc về bài viết của bạn.`,
            post: post._id
        });
    }
    return {
        isLiked,
        type: currentReaction,
        totalLikes: post.likesCount
    };
},
    async getPostLikes(postId, query = {}) {
        const page = Number(query.page) || 1;
        const limit = Math.min(Number(query.limit) || 20, 100);
        const skip = (page - 1) * limit;

        const filter = { post: postId };

        const [reactions, total] = await Promise.all([
            Reaction.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate('user', 'name avatar'),
            Reaction.countDocuments(filter)
        ]);

        return {
            users: reactions.map((r) => r.user),
            pagination: buildPagination(page, limit, total)
        };
    }
};