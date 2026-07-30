import mongoose from "mongoose";


const messageSchema = new mongoose.Schema({

        conversation:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Conversation",
        required:true
    },

    sender:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },


    receiver:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },


    content:{
        type:String,
        required:true
    },


    seen:{
        type:Boolean,
        default:false
    }


},{
    timestamps:true
});


export default mongoose.model("Message", messageSchema);