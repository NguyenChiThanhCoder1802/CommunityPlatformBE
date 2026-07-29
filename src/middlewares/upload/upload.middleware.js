import multer from 'multer';
import { CloudinaryService } from '../../services/upload/cloudinary.service.js';

export const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 20 * 1024 * 1024 }
});

export const cloudinaryUploadMiddleware = (type) => async (req, res, next) => {
    try {
        if (!req.file) {
            return next();
        }

        let uploaded;

        if (type === 'avatar') {
            uploaded = await CloudinaryService.uploadAvatar(req.file);
            req.body.avatarUrl = uploaded.url;
        } else if (type === 'coverPhoto') {
            uploaded = await CloudinaryService.uploadCoverPhoto(req.file);
            req.body.coverPhotoUrl = uploaded.url;
        } else {
            uploaded = await CloudinaryService.uploadImage(req.file);
            req.body.imageUrl = uploaded.url;
        }

        next();
    } catch (error) {
        next(error);
    }
};