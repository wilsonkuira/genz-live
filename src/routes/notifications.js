import express from 'express';
import axios from 'axios';

const router = express.Router();

// Send push notification via Expo Push API
router.post('/send', async (req, res) => {
  try {
    const { to, title, body, data } = req.body;
    
    if (!to || !title || !body) {
      return res.status(400).json({ error: 'Missing required fields: to, title, body' });
    }

    const message = {
      to: Array.isArray(to) ? to : [to],
      title,
      body,
      data: data || {},
      sound: 'default',
      priority: 'high',
    };

    const response = await axios.post('https://exp.host/--/api/v2/push/send', message, {
      headers: {
        'Accept': 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
    });

    res.json({ 
      success: true, 
      message: 'Notification sent successfully',
      expoResponse: response.data 
    });
  } catch (error) {
    console.error('Push notification error:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to send notification',
      details: error.response?.data || error.message 
    });
  }
});

// Register device for push notifications
router.post('/register', async (req, res) => {
  try {
    const { userId, expoPushToken } = req.body;
    
    if (!userId || !expoPushToken) {
      return res.status(400).json({ error: 'Missing userId or expoPushToken' });
    }

    // In a real app, you'd save this to the database
    // For now, just acknowledge the registration
    console.log(`Device registered for user ${userId}: ${expoPushToken}`);
    
    res.json({ 
      success: true, 
      message: 'Device registered for push notifications' 
    });
  } catch (error) {
    console.error('Device registration error:', error);
    res.status(500).json({ error: 'Failed to register device' });
  }
});

export default router;

