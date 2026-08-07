import Profile from '../../models/profile.model.js';
import User from '../../models/user.model.js';
import Friend from '../../models/friend.model.js';
import Post from '../../models/post.model.js';
import { StatusCodes } from 'http-status-codes';
import ApiError from '../../utils/apiError/apiError.js';

const getOrCreateProfile = async (userId) => {
    let profile = await Profile.findOne({ user: userId });

    if (!profile) {
        profile = await Profile.create({ user: userId });
    }

    return profile;
};

const buildProfileResponse = async (userId, profile) => {
    const user = await User.findById(userId).select('name email avatar gender dateOfBirth');
    const posts = await Post.find({ author: userId })
        .sort({ createdAt: -1 })
        .populate('author', 'name avatar');
    const profileData = profile.toObject();

    const about = profileData.about ?? {
        hometown: '',
        currentCity: '',
        workplace: '',
        education: '',
        relationship: 'private'
    };

    const privacy = profileData.privacy ?? {
        profileVisibility: 'public',
        showEmail: false,
        showPhone: false,
        showBirthday: true
    };

    const stats = profileData.stats ?? {
        followers: 0,
        following: 0,
        posts: posts.length,
        friends: 0
    };

    return {
        ...profileData,
        avatar: profileData.avatar || user?.avatar || null,
        coverPhoto: profileData.coverPhoto || null,
        bio: profileData.bio ?? '',
        about,
        website: profileData.website ?? '',
        interests: Array.isArray(profileData.interests) ? profileData.interests : [],
        featuredImages: Array.isArray(profileData.featuredImages) ? profileData.featuredImages : [],
        privacy,
        stats,
        posts,
        isPublic: profileData.isPublic ?? true,
        user: user
            ? {
                _id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar || profileData.avatar || null,
                gender: user.gender,
                dateOfBirth: user.dateOfBirth
            }
            : null
    };
};

export const profileService = {
    async getProfile(userId) {
        const profile = await getOrCreateProfile(userId);

        if (!profile) {
            throw new ApiError(StatusCodes.NOT_FOUND, 'Không tìm thấy profile');
        }

        return buildProfileResponse(userId, profile);
    },

    async updateProfile(userId, payload) {
        const profile = await getOrCreateProfile(userId);

        if (payload.name !== undefined || payload.gender !== undefined) {
            const userUpdate = {};

            if (payload.name !== undefined) {
                userUpdate.name = payload.name;
            }

            if (payload.gender !== undefined) {
                userUpdate.gender = payload.gender;
            }

            await User.findByIdAndUpdate(userId, { $set: userUpdate }, { new: true });
        }

        const allowedFields = [
            'bio',
            'website',
            'interests',
            'featuredImages',
            'privacy',
            'about',
            'isPublic'
        ];

        allowedFields.forEach((field) => {
            if (payload[field] !== undefined) {
                profile[field] = payload[field];
            }
        });

        await profile.save();
        return buildProfileResponse(userId, profile);
    },

    async updateAvatar(userId, avatarUrl) {
        const profile = await getOrCreateProfile(userId);
        profile.avatar = avatarUrl;
        await profile.save();

        await User.findByIdAndUpdate(userId, { $set: { avatar: avatarUrl } }, { new: true });
        return buildProfileResponse(userId, profile);
    },

    async updateCoverPhoto(userId, coverPhotoUrl) {
        const profile = await getOrCreateProfile(userId);
        profile.coverPhoto = coverPhotoUrl;
        await profile.save();
        return buildProfileResponse(userId, profile);
    },

    async getAllProfiles() {
        return Profile.find({}).populate('user', 'name email avatar');
    },
    async getProfileByTargetId(currentUserId, targetUserId) {
        // Lấy profile theo targetUserId
        const profile = await getOrCreateProfile(targetUserId);

        if (!profile) {
            throw new ApiError(StatusCodes.NOT_FOUND, 'Không tìm thấy profile');
        }

        const profileResponse = await buildProfileResponse(targetUserId, profile);

        // Nếu xem chính mình
        if (currentUserId.toString() === targetUserId.toString()) {
            return {
                ...profileResponse,
                friendStatus: 'self'
            };
        }

        // Kiểm tra quan hệ bạn bè giữa currentUserId và targetUserId
        const friendship = await Friend.findOne({
            $or: [
                { sender: currentUserId, receiver: targetUserId },
                { sender: targetUserId, receiver: currentUserId }
            ]
        });

        let friendStatus = 'none';
        if (friendship) {
            if (friendship.status === 'accepted') {
                friendStatus = 'friends';
            } else if (friendship.status === 'pending') {
                friendStatus = 'pending';
            }
        }

        return {
            ...profileResponse,
            friendStatus
        };
    }
};
