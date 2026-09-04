import express from 'express';
import Message from '../models/Chat.js';

const realChat = express.Router();

// Fetch all messages for a specific negotiation room
realChat.get('/:roomId', async (req, res) => {
    try {
        const { roomId } = req.params;
        // Find messages and sort them chronologically (oldest to newest)
        const messages = await Message.find({ room: roomId }).sort({ createdAt: 1 });

        res.json(messages);
    } catch (error) {
        console.error("Error fetching chat history:", error);
        res.status(500).json({ error: "Failed to load chat history" });
    }
});

export default realChat;