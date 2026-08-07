import { StatusCodes } from 'http-status-codes';
import { profileService } from '../../services/profile/profile.service.js';

const getProfile = async (req, res, next) => {
    try {
        const profile = await profileService.getProfile(req.user.id);
        res.status(StatusCodes.OK).json({ message: 'Lấy profile thành công', data: profile });
    } catch (error) {
        next(error);
    }
};

const updateProfile = async (req, res, next) => {
    try {
        const profile = await profileService.updateProfile(req.user.id, req.body);
        res.status(StatusCodes.OK).json({ message: 'Cập nhật profile thành công', data: profile });
    } catch (error) {
        next(error);
    }
};

const uploadAvatar = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(StatusCodes.BAD_REQUEST).json({ message: 'Thiếu file ảnh' });
        }

        const avatarUrl = req.body.avatarUrl || req.file?.path || null;
        const profile = await profileService.updateAvatar(req.user.id, avatarUrl);
        res.status(StatusCodes.OK).json({ message: 'Cập nhật avatar thành công', data: profile });
    } catch (error) {
        next(error);
    }
};

const uploadCoverPhoto = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(StatusCodes.BAD_REQUEST).json({ message: 'Thiếu file ảnh bìa' });
        }

        const coverPhotoUrl = req.body.coverPhotoUrl || req.file?.path || null;
        const profile = await profileService.updateCoverPhoto(req.user.id, coverPhotoUrl);
        res.status(StatusCodes.OK).json({ message: 'Cập nhật ảnh bìa thành công', data: profile });
    } catch (error) {
        next(error);
    }
};
const getProfileById = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const profile = await profileService.getProfileByTargetId(req.user.id, userId);
        res.status(StatusCodes.OK).json({ 
            message: 'Lấy thông tin profile người dùng thành công', 
            data: profile 
        });
    } catch (error) {
        next(error);
    }
};
export const ProfileController = {
    getProfile,
    getProfileById,
    updateProfile,
    uploadAvatar,
    uploadCoverPhoto
};
