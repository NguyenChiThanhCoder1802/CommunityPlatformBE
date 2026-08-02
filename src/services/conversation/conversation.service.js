import Conversation from "../../models/conversation.model.js";

const formatConversation = (conversation, currentUserId) => {
  const convObj = conversation.toObject ? conversation.toObject() : conversation;

  // Lọc lấy đối phương (Partner)
  const partner = convObj.participants?.find(
    (user) => user._id.toString() !== currentUserId.toString()
  );

  // Lấy unreadCount của chính user hiện tại
  const unreadCount = convObj.unreadCount?.[currentUserId] || 0;

  return {
    ...convObj,
    partner: partner || null, // FE chỉ cần dùng thuộc tính này
    unreadCount,              // Số tin nhắn chưa đọc của user hiện tại
  };
};
const getUserConversations = async (userId) => {
  const conversations = await Conversation.find({
    participants: userId,
  })
    .populate("participants", "name avatar email isOnline")
    .populate("lastMessage")
    .sort({
      lastMessageAt: -1,
    });

  // Transform mảng conversation trả về thêm field `partner`
  return conversations.map((conv) => formatConversation(conv, userId));
};
const createOrGetConversation = async (userId, receiverId) => {
  if (userId.toString() === receiverId.toString()) {
    throw new Error("Không thể tạo conversation với chính mình");
  }

  let conversation = await Conversation.findOne({
    participants: {
      $all: [userId, receiverId],
      $size: 2,
    },
  }).populate("participants", "name avatar email isOnline");

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [userId, receiverId],
      unreadCount: {
        [userId]: 0,
        [receiverId]: 0,
      },
    });
    await conversation.populate("participants", "name avatar email isOnline");
  }

  return formatConversation(conversation, userId);
};

const getConversationById = async (conversationId, userId) => {
  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: userId,
  }).populate("participants", "name avatar email isOnline");

  if (!conversation) {
    throw new Error("Conversation không tồn tại");
  }

  return formatConversation(conversation, userId);
};

const deleteConversation = async (conversationId, userId) => {
  const conversation = await Conversation.findOneAndDelete({
    _id: conversationId,
    participants: userId,
  });

  if (!conversation) {
    throw new Error("Không thể xóa conversation");
  }

  return conversation;
};

const updateLastMessage = async (
  conversationId,
  messageId,
  content
) => {
  return await Conversation.findByIdAndUpdate(
    conversationId,
    {
      lastMessage: messageId,
      lastMessageText: content,
      lastMessageAt: new Date(),
    },
    {
      new: true,
    }
  );
};

export const conversationService = {
  getUserConversations,
  createOrGetConversation,
  getConversationById,
  deleteConversation,
  updateLastMessage,
};