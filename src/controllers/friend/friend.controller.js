import { StatusCodes } from 'http-status-codes';
import {
    sendFriendRequest,
    getFriendRequests,
    acceptFriendRequest,
    rejectFriendRequest,
    searchUsers,
    removeFriend,
    getFriends,
    blockFriend,
    unblockFriend
} from '../../services/friend/friend.service.js';
const searchUsersController = async (req, res, next) => {
    try {
        const { keyword = "", page = 1, limit = 10 } = req.query;

        const result = await searchUsers(
            req.user.id,
            keyword,
            Number(page),
            Number(limit)
        );

        res.status(StatusCodes.OK).json({
            message: "Tìm kiếm người dùng thành công",
            data: result
        });
    } catch (error) {
        next(error);
    }
};
const sendFriendRequestController = async (req, res, next) => {
    try {
        const friend = await sendFriendRequest(req.user.id, req.params.receiverId);

        res.status(StatusCodes.CREATED).json({
            message: 'Gửi lời mời kết bạn thành công',
            data: friend
        });
    } catch (error) {
        next(error);
    }
};

const getFriendRequestsController = async (req, res, next) => {
    try {
        const requests = await getFriendRequests(req.user.id);

        res.status(StatusCodes.OK).json({
            message: 'Lấy danh sách lời mời kết bạn thành công',
            data: requests
        });
    } catch (error) {
        next(error);
    }
};

const acceptFriendRequestController = async (req, res, next) => {
    try {
        const request = await acceptFriendRequest(req.user.id, req.params.senderId);

        res.status(StatusCodes.OK).json({
            message: 'Chấp nhận lời mời kết bạn thành công',
            data: request
        });
    } catch (error) {
        next(error);
    }
};

const rejectFriendRequestController = async (req, res, next) => {
    try {
        const request = await rejectFriendRequest(req.user.id, req.params.senderId);

        res.status(StatusCodes.OK).json({
            message: 'Từ chối lời mời kết bạn thành công',
            data: request
        });
    } catch (error) {
        next(error);
    }
};

const removeFriendController = async (req, res, next) => {
    try {
        const result = await removeFriend(req.user.id, req.params.friendId);

        res.status(StatusCodes.OK).json({
            message: result.message,
            data: result
        });
    } catch (error) {
        next(error);
    }
};

const getFriendsController = async (req, res, next) => {
    try {
        const friends = await getFriends(req.user.id);

        res.status(StatusCodes.OK).json({
            message: 'Lấy danh sách bạn bè thành công',
            data: friends
        });
    } catch (error) {
        next(error);
    }
};

const blockFriendController = async (req, res, next) => {
    try {
        const relation = await blockFriend(req.user.id, req.params.friendId);

        res.status(StatusCodes.OK).json({
            message: 'Chặn người dùng thành công',
            data: relation
        });
    } catch (error) {
        next(error);
    }
};

const unblockFriendController = async (req, res, next) => {
    try {
        const relation = await unblockFriend(req.user.id, req.params.friendId);

        res.status(StatusCodes.OK).json({
            message: 'Bỏ chặn người dùng thành công',
            data: relation
        });
    } catch (error) {
        next(error);
    }
};

export const FriendController = {
    sendFriendRequest: sendFriendRequestController,
    getFriendRequests: getFriendRequestsController,
    acceptFriendRequest: acceptFriendRequestController,
    rejectFriendRequest: rejectFriendRequestController,
    removeFriend: removeFriendController,
    getFriends: getFriendsController,
    blockFriend: blockFriendController,
    unblockFriend: unblockFriendController,
    searchUsers: searchUsersController
};
