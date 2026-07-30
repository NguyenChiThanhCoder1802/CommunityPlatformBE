import {conversationService} from "../../services/conversation/conversation.service.js";
import { StatusCodes } from 'http-status-codes';


export const getConversations = async(req,res,next)=>{
    try{
        const data = await conversationService.getUserConversations(
        req.user.id
    );
        res.status(StatusCodes.OK).json(
        {
            message:"Lấy danh sách conversation thành công",
            data
        });
    }
    catch(error)
        {
        next(error);
        }
    };

export const createConversation = async(req,res,next)=>{
    try{
        const conversation = await conversationService.createOrGetConversation(
            req.user.id,
            req.body.receiverId
        );

    res.status(StatusCodes.CREATED).json({
        success:true,
        message:"Tạo conversation thành công",
        data:conversation
    });
    }
    catch(error)
        {
        next(error);
        }
    };
export const getConversation = async(req,res,next)=>{
    try{
        const conversation = await conversationService.getConversationById(
            req.params.id,
            req.user.id
    );

    res.status(StatusCodes.OK).json({
        success:true,
        message:"Lấy conversation thành công",
        data:conversation
    });
    }
    catch(error)
        {
        next(error);
        }
    };

export const deleteConversation = async(req,res,next)=>{
    try{
        await conversationService.deleteConversation(
            req.params.id,
            req.user.id
    );
    res.status(StatusCodes.OK).json({
        success:true,
        message:
        "Xóa conversation thành công"
    });
    }
    catch(error)
        {
        next(error);
        }
};