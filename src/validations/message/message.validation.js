import Joi from 'joi'
import { StatusCodes } from 'http-status-codes'
import ApiError from '../../utils/apiError/apiError.js'

const objectIdRule = Joi.string().regex(/^[0-9a-fA-F]{24}$/).message('ID không hợp lệ')

export const messageValidation = {
  sendMessage: (req, res, next) => {
    const schema = Joi.object({
      conversationId: objectIdRule.optional(),
      receiverId: objectIdRule.required(),
      content: Joi.string().trim().required().max(2000)
    })

    const { error } = schema.validate(req.body)
    if (error) {
      return next(new ApiError(StatusCodes.BAD_REQUEST, error.details[0].message))
    }
    next()
  },

  getMessages: (req, res, next) => {
    const schema = Joi.object({
      conversationId: objectIdRule.required()
    })

    const { error } = schema.validate(req.params)
    if (error) {
      return next(new ApiError(StatusCodes.BAD_REQUEST, error.details[0].message))
    }
    next()
  }
}