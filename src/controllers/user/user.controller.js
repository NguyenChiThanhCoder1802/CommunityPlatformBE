import { StatusCodes } from 'http-status-codes';
import { userService } from '../../services/user/user.service.js';

const searchUsers = async (req, res, next) => {
    try {
        const result = await userService.searchUsers(req.user.id, req.query);

        res.status(StatusCodes.OK).json({
            message: 'Tìm kiếm người dùng thành công',
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const UserController = {
    searchUsers
};