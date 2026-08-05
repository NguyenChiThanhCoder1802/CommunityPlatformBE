import Friend from "../../models/friend.model.js";
import User from "../../models/user.model.js";
import { StatusCodes } from "http-status-codes";
import { notificationEventEmitter } from "../../events/notificationEvents.js";


export const searchUsers = async (userId, keyword, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;

    // Lấy toàn bộ quan hệ của user hiện tại
    const relations = await Friend.find({
        $or: [
            { sender: userId },
            { receiver: userId }
        ]
    }).select("sender receiver");

    // Danh sách id cần loại bỏ
    const excludeIds = [userId];

    relations.forEach(item => {
        if (item.sender.toString() === userId) {
            excludeIds.push(item.receiver.toString());
        } else {
            excludeIds.push(item.sender.toString());
        }
    });

    const filter = {
        _id: {
            $nin: excludeIds
        }
    };

    if (keyword && keyword.trim()) {
        filter.$or = [
            {
                name: {
                    $regex: keyword,
                    $options: "i"
                }
            },
            {
                email: {
                    $regex: keyword,
                    $options: "i"
                }
            }
        ];
    }

    const users = await User.find(filter)
        .select("name avatar email isOnline")
        .sort({
            name: 1
        })
        .skip(skip)
        .limit(limit);

    const total = await User.countDocuments(filter);

    return {
        users,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
};
// Gửi lời mời kết bạn
export const sendFriendRequest = async (senderId, receiverId) => {
    if (senderId === receiverId) {
        throw {
            status: StatusCodes.BAD_REQUEST,
            message: "Bạn không thể kết bạn với chính mình."
        };
    }

    const receiver = await User.findById(receiverId);

    if (!receiver) {
        throw {
            status: StatusCodes.NOT_FOUND,
            message: "Không tìm thấy người dùng."
        };
    }

    const existed = await Friend.findOne({
        $or: [
            { sender: senderId, receiver: receiverId },
            { sender: receiverId, receiver: senderId }
        ]
    });

    if (existed) {
        throw {
            status: StatusCodes.BAD_REQUEST,
            message: "Đã tồn tại lời mời hoặc đã là bạn."
        };
    }

    const friend = await Friend.create({
        sender: senderId,
        receiver: receiverId,
        status: "pending"
    });
    const senderUser = await User.findById(senderId).select("name");
    const senderName = senderUser ? senderUser.name : "Ai đó";

    notificationEventEmitter.emit("send_notification", {
        sender: senderId,
        receiver: receiverId,
        type: "friend_request",
        message: `${senderName} đã gửi cho bạn một lời mời kết bạn.`
    });
    return friend;
};

/**
 * Danh sách lời mời nhận được
 */
export const getFriendRequests = async (userId) => {
    return await Friend.find({
        receiver: userId,
        status: "pending"
    })
        .populate("sender", "name avatar email")
        .sort({ createdAt: -1 });
};

/**
 * Chấp nhận lời mời
 */
export const acceptFriendRequest = async (userId, senderId) => {

    const request = await Friend.findOne({
        sender: senderId,
        receiver: userId,
        status: "pending"
    });

    if (!request) {
        throw {
            status: StatusCodes.NOT_FOUND,
            message: "Không tìm thấy lời mời."
        };
    }

    request.status = "accepted";

    await request.save();
    const accepterUser = await User.findById(userId).select("name");
    const accepterName = accepterUser ? accepterUser.name : "Ai đó";

    notificationEventEmitter.emit("send_notification", {
        sender: userId,
        receiver: senderId,
        type: "friend_accept",
        message: `${accepterName} đã chấp nhận lời mời kết bạn của bạn.`
    });
    return request;
};

/**
 * Từ chối lời mời
 */
export const rejectFriendRequest = async (userId, senderId) => {

    const request = await Friend.findOne({
        sender: senderId,
        receiver: userId,
        status: "pending"
    });

    if (!request) {
        throw {
            status: StatusCodes.NOT_FOUND,
            message: "Không tìm thấy lời mời."
        };
    }

    request.status = "rejected";

    await request.save();

    return request;
};

/**
 * Hủy kết bạn
 */
export const removeFriend = async (userId, friendId) => {

    const relation = await Friend.findOne({
        status: "accepted",
        $or: [
            { sender: userId, receiver: friendId },
            { sender: friendId, receiver: userId }
        ]
    });

    if (!relation) {
        throw {
            status: StatusCodes.NOT_FOUND,
            message: "Hai người chưa là bạn."
        };
    }

    await relation.deleteOne();

    return {
        message: "Hủy kết bạn thành công."
    };
};

/**
 * Danh sách bạn bè
 */
export const getFriends = async (userId) => {

    const friends = await Friend.find({
        status: "accepted",
        $or: [
            { sender: userId },
            { receiver: userId }
        ]
    })
        .populate("sender", "name avatar email isOnline")
        .populate("receiver", "name avatar email isOnline");

    return friends.map(friend => {

        if (friend.sender._id.toString() === userId) {
            return friend.receiver;
        }

        return friend.sender;
    });
};

/**
 * Chặn người dùng
 */
export const blockFriend = async (userId, friendId) => {

    const relation = await Friend.findOne({
        $or: [
            { sender: userId, receiver: friendId },
            { sender: friendId, receiver: userId }
        ]
    });

    if (!relation) {
        throw {
            status: StatusCodes.NOT_FOUND,
            message: "Không tìm thấy quan hệ."
        };
    }

    relation.status = "blocked";

    await relation.save();

    return relation;
};

/**
 * Bỏ chặn
 */
export const unblockFriend = async (userId, friendId) => {

    const relation = await Friend.findOne({
        status: "blocked",
        $or: [
            { sender: userId, receiver: friendId },
            { sender: friendId, receiver: userId }
        ]
    });

    if (!relation) {
        throw {
            status: StatusCodes.NOT_FOUND,
            message: "Không tìm thấy người bị chặn."
        };
    }

    relation.status = "accepted";

    await relation.save();

    return relation;
};