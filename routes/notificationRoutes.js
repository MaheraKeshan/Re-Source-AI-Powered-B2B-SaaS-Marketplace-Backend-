import express from "express";
import { getUnreadNotifications, markAsRead } from "../controllers/notificationController.js";

const router = express.Router();

// Fetch unread notifications for a specific user ID/Email
router.get("/unread/:userId", getUnreadNotifications);

// Mark a specific notification as read
router.put("/:id/read", markAsRead);


export default router;