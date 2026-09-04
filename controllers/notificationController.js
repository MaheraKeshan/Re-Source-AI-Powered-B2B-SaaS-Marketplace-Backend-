import Notification from "../models/Notification.js";

// @desc    Get unread notifications for the dropdown
// @route   GET /api/notifications/unread/:userId
// @access  Public / Private
export const getUnreadNotifications = async (req, res) => {
  try {
    const { userId } = req.params; // Get the user ID from the URL parameters

    // Fetch notifications that belong to this user and haven't been read yet
    const notifications = await Notification.find({
      receiverId: userId,
      isRead: false
    })
      .sort({ createdAt: -1 }) // Newest first
      .limit(10); // Keep the dropdown clean with a max of 10

    res.status(200).json(notifications);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ message: "Failed to fetch notifications." });
  }
};

// @desc    Mark a notification as read so it disappears from the dropdown
// @route   PUT /api/notifications/:id/read
// @access  Public / Private
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedNotification = await Notification.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true }
    );

    if (!updatedNotification) {
      return res.status(404).json({ message: "Notification not found." });
    }

    res.status(200).json({ message: "Marked as read", updatedNotification });
  } catch (error) {
    console.error("Error marking notification read:", error);
    res.status(500).json({ message: "Failed to update." });
  }
};