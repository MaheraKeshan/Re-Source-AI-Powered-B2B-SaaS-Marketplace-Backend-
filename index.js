import bodyParser from 'body-parser';// Import body-parser
import express from 'express'; // Import express
import mongoose from 'mongoose';
import productRouter from './routes/productRouter.js';
import userRouter from './routes/userRouter.js';
import orderRouter from './routes/orderRouter.js';
import jwt from 'jsonwebtoken';
import cors from 'cors'; // Import cors
import dotenv from 'dotenv'; // Import dotenv
dotenv.config();
// Load environment variables from .env file
import reviewRouter from './routes/reviewRouter.js';
import analyticsRouter from './routes/analyticsRouter.js';
import notificationRoutes from './routes/notificationRoutes.js';
import Notification from "./models/Notification.js";
import chatRouter from './routes/realChat.js'; // real-time chat history
import aiBotRouter from './routes/chatRouter.js'; // AI chatbot
import matchmakingRouter from './routes/matchmakingRouter.js';
import Message from './models/Chat.js';

// --- ADDED SOCKET.IO IMPORTS ---
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express(); // Create an express app

// --- WRAP EXPRESS IN HTTP SERVER ---
const httpServer = createServer(app);

// --- INITIALIZE SOCKET.IO ---
const io = new Server(httpServer, {
    cors: {
        origin: "http://localhost:5173", // Replace with your frontend URL if different
        methods: ["GET", "POST"]
    }
});

app.use(cors()) // Use cors middleware to enable CORS
// Add body-parser to express app
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

app.use((req, res, next) => {
    const tokenString = req.header("Authorization")
    if (tokenString != null) {
        const token = tokenString.replace("Bearer ", "")

        jwt.verify(token, process.env.JWT_KEY,
            (err, decoded) => {
                if (decoded != null) {
                    req.user = decoded
                    next()
                } else {
                    res.status(403).json({
                        message: "Unauthorized"
                    })
                }
            }
        )
    } else {
        next()
    }
})
mongoose.connect(process.env.MONGODB_URL).then(() => {
    console.log("Connected to MongoDB")
}).catch((err) => { console.log("Error: ", err) })

//Plug in

app.use("/products", productRouter)
app.use("/users", userRouter)
app.use("/orders", orderRouter)
app.use('/reviews', reviewRouter)
app.use("/analytics", analyticsRouter)
app.use("/notifications", notificationRoutes);
app.use("/chat", chatRouter);
app.use("/chatbot", aiBotRouter);
app.use("/matchmake", matchmakingRouter);


// --- SOCKET.IO REAL-TIME LOGIC ---
io.on("connection", (socket) => {
    console.log(`User Connected: ${socket.id}`);

    // Join private chat room
    socket.on("join_room", (roomId) => {
        socket.join(roomId);
        console.log(`User with ID: ${socket.id} joined room: ${roomId}`);
    });

    // Join personal notification room
    socket.on("join_notification_room", (userId) => {
        socket.join(`notify_${userId}`);
        console.log(`User ${socket.id} joined notification room: notify_${userId}`);
    });

    // Listen for new messages
    socket.on("send_message", async (data) => {
        try {
            // 1. Save chat message
            const newMessage = new Message({
                room: data.room,
                author: data.author,
                authorId: data.authorId,
                message: data.message,
                time: data.time
            });
            await newMessage.save();

            // 2. Send message to the other user in chat room
            socket.to(data.room).emit("receive_message", data);

            // 3. Create notification for receiver
            if (data.receiverId) {
                const newNotification = new Notification({
                    receiverId: data.receiverId,
                    title: data.author,
                    message: data.message,
                    link: "/communication"
                });

                await newNotification.save();

                // 4. Send live notification only to receiver
                io.to(`notify_${data.receiverId}`).emit("receive_notification", {
                    _id: newNotification._id,
                    receiverId: newNotification.receiverId,
                    title: newNotification.title,
                    message: newNotification.message,
                    link: newNotification.link,
                    isRead: newNotification.isRead,
                    createdAt: newNotification.createdAt
                });
            }

        } catch (error) {
            console.error("Failed to save message/notification:", error);
        }
    });

    socket.on("disconnect", () => {
        console.log("User Disconnected", socket.id);
    });
});


//app.delete("/",
//(req,res)=> {res.json(
//{
//autherName: "Mahera Keshan",
// profilePicture: "https://www.google.com",
//message: "This is a delete request",
// likes: 150,
//comments: [
// {
//name: "Mahera Keshan",
//profilePicture: "https://www.google.com",
//comment: "Nice post",
// }
//  ]

//  }
// )
// }
//)



//app.put("/",
// (req,res)=> {res.json(
//{
// autherName: "Mahera Keshan",
// profilePicture: "https://www.google.com",
//  likes: 150,
//  message: "This is a put request",
//   comments: [
//    {
//     name: "Mahera Keshan",
//     profilePicture: "https://www.google.com",
//    comment: "Nice post",  
///   }
// ]
// }
// )
// }
//)


//function successFullyStarted(){
//console.log('Server is running on port 3000')}

// app.listen( 5000, successFullyStarted)

// --- UPDATED TO USE HTTPSERVER ---
httpServer.listen(3000,
    () => {
        console.log('Server is running on port 3000 with Real-Time Sockets Active')
    }
)