import express from 'express';
import { handleChat } from '../controllers/chatController.js';
import rateLimit from 'express-rate-limit';

const chatRouter = express.Router();

// Create a rate limiter
const chatLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute window
    max: 5, // Limit each IP to 5 requests per windowMs
    message: { error: "You are sending messages too quickly. Please wait a minute and try again." },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Define the POST route for the chatbot
chatRouter.post('/', chatLimiter, handleChat);

export default chatRouter;