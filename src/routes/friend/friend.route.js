import express from 'express';
import { FriendController } from '../../controllers/friend/friend.controller.js';
import { authMiddleware } from '../../middlewares/auth/auth.middleware.js';

const Router = express.Router();

Router.use(authMiddleware);
Router.get(
    "/search",
    authMiddleware,
    FriendController.searchUsers
);
Router.post('/request/:receiverId', FriendController.sendFriendRequest);
Router.get('/requests', FriendController.getFriendRequests);
Router.post('/requests/:senderId/accept', FriendController.acceptFriendRequest);
Router.post('/requests/:senderId/reject', FriendController.rejectFriendRequest);
Router.delete('/:friendId', FriendController.removeFriend);
Router.get('/', FriendController.getFriends);
Router.post('/block/:friendId', FriendController.blockFriend);
Router.post('/unblock/:friendId', FriendController.unblockFriend);

export const friendRouter = Router;
