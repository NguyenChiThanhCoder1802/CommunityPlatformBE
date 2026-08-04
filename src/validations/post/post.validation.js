import Joi from 'joi';

const createPostSchema = Joi.object({
    content: Joi.string().trim().max(5000),
    images: Joi.array().items(Joi.string().uri()).max(10),
    videos: Joi.array().items(Joi.string().uri()).max(10),
    visibility: Joi.string().valid('public', 'friends', 'private')
}).custom((value, helpers) => {
    const hasContent = typeof value.content === 'string' && value.content.trim() !== '';
    const hasImages = Array.isArray(value.images) && value.images.length > 0;
    const hasVideos = Array.isArray(value.videos) && value.videos.length > 0;

    if (!hasContent && !hasImages && !hasVideos) {
        return helpers.message('Bài viết cần có nội dung hoặc ít nhất một ảnh/video');
    }

    return value;
});

const updatePostSchema = Joi.object({
    content: Joi.string().trim().max(5000),
    images: Joi.array().items(Joi.string().uri()).max(10),
    videos: Joi.array().items(Joi.string().uri()).max(10),
    visibility: Joi.string().valid('public', 'friends', 'private'),
    status: Joi.string().valid('active', 'deleted', 'hidden')
}).custom((value, helpers) => {
    const hasContent = typeof value.content === 'string' && value.content.trim() !== '';
    const hasImages = Array.isArray(value.images) && value.images.length > 0;
    const hasVideos = Array.isArray(value.videos) && value.videos.length > 0;

    if (!hasContent && !hasImages && !hasVideos && value.status !== 'deleted') {
        return helpers.message('Bài viết cần có nội dung hoặc ít nhất một ảnh/video');
    }

    return value;
});

const validate = (schema) => (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false, allowUnknown: false });

    if (error) {
        return res.status(400).json({
            message: error.details.map((item) => item.message)
        });
    }

    next();
};

export const postValidation = {
    createPost: validate(createPostSchema),
    updatePost: validate(updatePostSchema)
};
