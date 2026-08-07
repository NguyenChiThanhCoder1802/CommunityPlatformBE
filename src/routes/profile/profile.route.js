import express from 'express';
import { ProfileController } from '../../controllers/profile/profile.controller.js';
import { profileValidation } from '../../validations/profile/profile.validation.js';
import { authMiddleware } from '../../middlewares/auth/auth.middleware.js';
import multer from 'multer';
import { cloudinaryUploadMiddleware } from '../../middlewares/upload/upload.middleware.js';

const Router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

Router.use(authMiddleware);
Router.get('/', ProfileController.getProfile);
Router.put('/', profileValidation.updateProfile, ProfileController.updateProfile);
Router.post('/avatar', upload.single('avatar'), cloudinaryUploadMiddleware('avatar'), ProfileController.uploadAvatar);
Router.post('/cover-photo', upload.single('coverPhoto'), cloudinaryUploadMiddleware('coverPhoto'), ProfileController.uploadCoverPhoto);
Router.get('/:userId', ProfileController.getProfileById);
export const profileRouter = Router;
