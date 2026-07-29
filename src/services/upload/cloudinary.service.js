import crypto from 'crypto';
import cloudinary from '../../configs/cloudinary.js';
import ApiError from '../../utils/apiError/apiError.js';
import { StatusCodes } from 'http-status-codes';
import { env } from '../../configs/env.js';

const generateSecurePublicId = (prefix = 'file') => {
    const secret = env.CLOUDINARY_PUBLIC_ID_SECRET || crypto.randomBytes(16).toString('hex');
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(prefix + Date.now() + crypto.randomBytes(8).toString('hex'));
    return hmac.digest('hex');
};

const bufferToDataUri = (file) => `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

const uploadBuffer = async (file, { folder, resource_type = 'image', transformation } = {}) => {
    try {
        const public_id = generateSecurePublicId(folder);
        const result = await cloudinary.uploader.upload(bufferToDataUri(file), {
            folder,
            public_id,
            resource_type,
            overwrite: false,
            transformation
        });

        return {
            url: result.secure_url,
            publicId: result.public_id,
            type: result.resource_type
        };
    } catch (error) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Upload ảnh lên Cloudinary thất bại');
    }
};

export const CloudinaryService = {
    uploadAvatar(file) {
        return uploadBuffer(file, {
            folder: 'community/avatar',
            transformation: [{ width: 500, height: 500, crop: 'fill', gravity: 'face' }]
        });
    },

    uploadCoverPhoto(file) {
        return uploadBuffer(file, {
            folder: 'community/cover',
            transformation: [{ width: 1600, height: 900, crop: 'fill' }]
        });
    },

    uploadImage(file, folder = 'community/general') {
        return uploadBuffer(file, { folder });
    },

    uploadImages(files, folder = 'community/general') {
        return Promise.all(files.map((file) => this.uploadImage(file, folder)));
    }
};
