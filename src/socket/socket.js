import { handleChat } from "./chat.socket.js";
import { handleNotification } from "./notification.socket.js";


const onlineUsers = new Map();


export default function initSocket(io){


    io.on("connection",(socket)=>{


        console.log(
            "User connected:",
            socket.id
        );


        socket.on(
            "join",
            (userId)=>{


                onlineUsers.set(
                    userId,
                    socket.id
                );


                console.log(
                    "Online:",
                    userId
                );


            }
        );



        handleChat(
            io,
            socket,
            onlineUsers
        );


        handleNotification(
            io,
            socket,
            onlineUsers
        );



        socket.on(
            "disconnect",
            ()=>{


                for(
                    let [userId,id]
                    of onlineUsers
                ){

                    if(id===socket.id)
                    {
                        onlineUsers.delete(userId);
                    }

                }


            }
        );

    });


}