import mongoose from "mongoose";
const notificationSchema =
new mongoose.Schema({

receiver:{
 type:mongoose.Schema.Types.ObjectId,
 ref:"User"
},


sender:{
 type:mongoose.Schema.Types.ObjectId,
 ref:"User"
},


type:{
 type:String,
 enum:[
 "friend_request",
 "friend_accept",
 "new_post"
 ]
},


message:String,


isRead:{
 type:Boolean,
 default:false
}


},{
timestamps:true
});


export default mongoose.model(
"Notification",
notificationSchema
);