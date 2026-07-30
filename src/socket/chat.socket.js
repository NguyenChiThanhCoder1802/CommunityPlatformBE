import Message from "../models/message.model.js";


export function handleChat(
    io,
    socket,
    onlineUsers
){



socket.on(
"send_message",
async(data)=>{


const {
    sender,
    receiver,
    content
}=data;



// lưu database

const message =
await Message.create({

    sender,
    receiver,
    content

});



// gửi realtime

const receiverSocket =
onlineUsers.get(receiver);



if(receiverSocket)
{

io.to(receiverSocket)
.emit(
    "receive_message",
    message
);


}



});


}