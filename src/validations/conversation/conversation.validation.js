import Joi from "joi";

const createConversationSchema = Joi.object({
  receiverId: Joi.string()
    .required()
    .messages({
      "string.empty": "Receiver id không được rỗng",
      "any.required": "Receiver id là bắt buộc",
    }),
});

export const conversationValidation = {
  createConversation: (req, res, next) => {
    const { error } = createConversationSchema.validate(req.body, {
      abortEarly: false,
    });

    if (error) {
      return res.status(400).json({
        message: error.details.map((item) => item.message),
      });
    }

    next();
  },
};