import Conversation from "../../models/conversation.model.js";

const getUserConversations = async (userId) => {
  return await Conversation.find({
    participants: userId,
  })
    .populate("participants", "name avatar email")
    .populate("lastMessage")
    .sort({
      lastMessageAt: -1,
    });
};

const createOrGetConversation = async (userId, receiverId) => {
  if (userId.toString() === receiverId.toString()) {
    throw new Error("Không thể tạo conversation với chính mình");
  }

  let conversation = await Conversation.findOne({
    participants: {
      $all: [userId, receiverId],
    },
  });

  if (conversation) {
    return conversation;
  }

  conversation = await Conversation.create({
    participants: [userId, receiverId],
    unreadCount: {
      [userId]: 0,
      [receiverId]: 0,
    },
  });

  return conversation;
};

const getConversationById = async (conversationId, userId) => {
  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: userId,
  }).populate("participants", "name avatar email");

  if (!conversation) {
    throw new Error("Conversation không tồn tại");
  }

  return conversation;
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