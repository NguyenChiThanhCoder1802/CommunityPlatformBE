import Message from "../../models/message.model.js";
import Conversation from "../../models/conversation.model.js";
import { encryptText, decryptText } from "../../utils/crypto/crypto.js";
import ApiError from "../../utils/apiError/apiError.js";
import { StatusCodes } from "http-status-codes";
import { chatEventEmitter } from "../../events/chatEvents.js";

const sendMessage = async (senderId, { receiverId, content, conversationId } = {}) => {
  // 1. Kiểm tra senderId
  if (!senderId) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Người gửi không xác định (Thiếu Auth Token)");
  }

  let conversation = null;

  // 2. Tìm cuộc trò chuyện
  if (conversationId) {
    conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      throw new ApiError(StatusCodes.NOT_FOUND, "Không tìm thấy cuộc trò chuyện");
    }
  } else if (receiverId) {
    conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId], $size: 2 },
    });
  } else {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Cần cung cấp receiverId hoặc conversationId");
  }

  // 3. Tự động suy ra receiverId nếu người dùng chỉ truyền conversationId
  if (!receiverId && conversation) {
    const targetParticipant = conversation.participants.find(
      (p) => p.toString() !== senderId.toString()
    );
    receiverId = targetParticipant ? targetParticipant.toString() : null;
  }

  if (!receiverId) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Không xác định được người nhận");
  }

  // 4. Validate không cho tự gửi cho chính mình
  if (senderId.toString() === receiverId.toString()) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Không thể tự gửi tin nhắn cho chính mình");
  }

  // 5. Khởi tạo Conversation mới nếu chưa có
  if (!conversation) {
    conversation = await Conversation.create({
      participants: [senderId, receiverId],
      unreadCount: new Map([
        [senderId.toString(), 0],
        [receiverId.toString(), 1],
      ]),
    });
  } else {
    // Tăng unreadCount cho người nhận
    const existingUnread = conversation.unreadCount || new Map();
    const currentUnread = existingUnread.get(receiverId.toString()) || 0;
    existingUnread.set(receiverId.toString(), currentUnread + 1);
    conversation.unreadCount = existingUnread;
  }

  // 6. Tạo tin nhắn và cập nhật Conversation
  const encryptedContent = encryptText(content);

  let message = await Message.create({
    conversation: conversation._id,
    sender: senderId,
    receiver: receiverId,
    content: encryptedContent,
  });

  conversation.lastMessage = message._id;
  conversation.lastMessageText = content;
  conversation.lastMessageAt = message.createdAt;
  await conversation.save();

  // Populate thông tin người gửi và người nhận
  message = await message.populate([
    { path: "sender", select: "name avatar email" },
    { path: "receiver", select: "name avatar email" },
  ]);

  const messageObj = message.toObject();
  messageObj.content = content; // Trả về plain-text cho caller

  const payload = {
    ...messageObj,
    conversation: conversation._id.toString(),
    conversationId: conversation._id.toString(),
  };

  // 7. Bắn Event nội bộ để Socket Layer nhận và phát thông báo Realtime
  chatEventEmitter.emit("message_created", {
    payload,
    conversation,
    receiverId,
  });

  return { message: messageObj, conversation, payload };
};

const getMessages = async (conversationId, userId, page = 1, limit = 50) => {
  // Kiểm tra quyền truy cập conversation
  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: userId,
  });

  if (!conversation) {
    throw new ApiError(StatusCodes.FORBIDDEN, "Bạn không có quyền truy cập cuộc trò chuyện này");
  }

  const skip = (page - 1) * limit;

  const messages = await Message.find({ conversation: conversationId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate("sender", "name avatar email")
    .populate("receiver", "name avatar email")
    .lean();

  // Giải mã nội dung tin nhắn trước khi trả về FE
  const decryptedMessages = messages.map((msg) => ({
    ...msg,
    content: decryptText(msg.content),
  }));

  // Reset unreadCount cho user hiện tại khi đọc danh sách
  if (conversation.unreadCount?.get(userId.toString()) > 0) {
    conversation.unreadCount.set(userId.toString(), 0);
    await conversation.save();
  }

  return decryptedMessages.reverse(); // Đảo lại theo thứ tự thời gian tăng dần
};

const markAsSeen = async (conversationId, userId) => {
  await Message.updateMany(
    { conversation: conversationId, receiver: userId, seen: false },
    { $set: { seen: true } }
  );

  const conversation = await Conversation.findById(conversationId);
  if (conversation && conversation.unreadCount) {
    conversation.unreadCount.set(userId.toString(), 0);
    await conversation.save();
  }

  return true;
};

export const messageService = {
  sendMessage,
  getMessages,
  markAsSeen,
};