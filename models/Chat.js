import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
    {
        room: {
            type: String,
            required: true,
            index: true // Indexed for faster querying when loading chat history
        },
        author: {
            type: String,
            required: true
        },
        authorId: {
            type: String,
            required: false // Optional, prevents crashes if client session lacks DB ID
        },
        message: {
            type: String,
            required: true
        },
        time: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true // Automatically adds createdAt and updatedAt fields
    }
);

const Message = mongoose.model('Message', messageSchema);
export default Message;