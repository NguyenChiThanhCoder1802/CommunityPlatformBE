import mongoose from "mongoose";


const conversationSchema =
new mongoose.Schema(
{

    participants:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true
        }
    ],


    lastMessage:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Message"
    },


    lastMessageText:{
        type:String,
        default:""
    },


    lastMessageAt:{
        type:Date,
        default:Date.now
    },


    unreadCount:{
        type:Map,
        of:Number,
        default:{}
    }


},
{
    timestamps:true
}

);


// tránh tạo nhiều conversation giữa 2 user
conversationSchema.index({
    participants:1
},{
    unique:true
});


export default mongoose.model("Conversation",conversationSchema);