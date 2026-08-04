import { messageService } from "../../services/message/message.service.js";
import { StatusCodes } from "http-status-codes";

export const sendMessage = async (req, res, next) => {
  try {
    const senderId = req.user._id || req.user.id;
    const { receiverId, content, conversationId } = req.body;

    // Gọi Service xử lý DB + tự động kích hoạt Event phát Socket
    const { payload } = await messageService.sendMessage(senderId, {
      receiverId,
      content,
      conversationId,
    });

    return res.status(StatusCodes.CREATED).json({
      success: true,
      data: payload,
    });
  } catch (error) {
    next(error);
  }
};

const getMessages = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { conversationId } = req.params;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 50;

    const messages = await messageService.getMessages(conversationId, userId, page, limit);

    return res.status(StatusCodes.OK).json({
      success: true,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};

const markAsSeen = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { conversationId } = req.params;

    await messageService.markAsSeen(conversationId, userId);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Đã đánh dấu xem tin nhắn",
    });
  } catch (error) {
    next(error);
  }
};

export const messageController = {
  sendMessage,
  getMessages,
  markAsSeen,
};