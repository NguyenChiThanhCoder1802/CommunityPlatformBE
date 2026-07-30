import Notification 
from "../models/notification.model.js";



export function handleNotification(
io,
socket,
onlineUsers
){



socket.on(
"send_notification",
async(data)=>{


const notification =
await Notification.create(data);



const receiverSocket =
onlineUsers.get(
data.receiver
);



if(receiverSocket)
{

io.to(receiverSocket)
.emit(
"new_notification",
notification
);

}



});


}