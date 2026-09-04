import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    receiverId: {
      type: String, // String to handle both MongoDB _id or emails, depending on your frontend
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true // e.g., The sender's name
    },
    message: {
      type: String,
      required: true // e.g., "Hello!"
    },
    isRead: {
      type: Boolean,
      default: false
    },
    link: {
      type: String,
      default: "/communication"
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("Notification", notificationSchema);