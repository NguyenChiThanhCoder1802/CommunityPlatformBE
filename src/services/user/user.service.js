import User from '../../models/user.model.js';
import Friend from '../../models/friend.model.js';

const buildPagination = (page, limit, total) => ({
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0
});

const FRIEND_STATUS = {
    NONE: 'none',
    FRIENDS: 'friends',
    PENDING_SENT: 'pending_sent',
    PENDING_RECEIVED: 'pending_received',
    BLOCKED: 'blocked'
};

export const userService = {
 
    async searchUsers(currentUserId, query = {}) {
        const keyword = typeof query.keyword === 'string' ? query.keyword.trim() : '';
        const page = Number(query.page) || 1;
        const limit = Math.min(Number(query.limit) || 10, 50);
        const skip = (page - 1) * limit;

        if (!keyword) {
            return {
                users: [],
                pagination: buildPagination(page, limit, 0)
            };
        }

        const filter = {
            _id: { $ne: currentUserId },
            status: 'active',
            $or: [
                { name: { $regex: keyword, $options: 'i' } },
                { email: { $regex: keyword, $options: 'i' } }
            ]
        };

        const [users, total] = await Promise.all([
            User.find(filter)
                .select('name avatar email isOnline')
                .sort({ name: 1 })
                .skip(skip)
                .limit(limit),
            User.countDocuments(filter)
        ]);

        if (users.length === 0) {
            return { users: [], pagination: buildPagination(page, limit, total) };
        }

        const userIds = users.map((u) => u._id);

        // Lấy toàn bộ quan hệ friend liên quan giữa currentUser và các user tìm được
        const relations = await Friend.find({
            $or: [
                { sender: currentUserId, receiver: { $in: userIds } },
                { receiver: currentUserId, sender: { $in: userIds } }
            ]
        });

        const relationMap = new Map();
        relations.forEach((rel) => {
            const otherId = rel.sender.toString() === currentUserId.toString()
                ? rel.receiver.toString()
                : rel.sender.toString();

            let status = FRIEND_STATUS.NONE;
            if (rel.status === 'accepted') {
                status = FRIEND_STATUS.FRIENDS;
            } else if (rel.status === 'blocked') {
                status = FRIEND_STATUS.BLOCKED;
            } else if (rel.status === 'pending') {
                status = rel.sender.toString() === currentUserId.toString()
                    ? FRIEND_STATUS.PENDING_SENT
                    : FRIEND_STATUS.PENDING_RECEIVED;
            }

            relationMap.set(otherId, status);
        });

        const result = users.map((user) => ({
            _id: user._id,
            name: user.name,
            avatar: user.avatar,
            email: user.email,
            isOnline: user.isOnline,
            friendStatus: relationMap.get(user._id.toString()) || FRIEND_STATUS.NONE
        }));

        return {
            users: result,
            pagination: buildPagination(page, limit, total)
        };
    }
};