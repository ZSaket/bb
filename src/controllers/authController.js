const axios = require('axios');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authController = {
  // Get Airtable OAuth URL
  getAuthUrl: (req, res) => {
    const authUrl = `https://airtable.com/oauth/authorize?client_id=${process.env.AIRTABLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(process.env.AIRTABLE_REDIRECT_URI)}&response_type=code&scope=data.records:read data.records:write data.recordComments:read data.recordComments:write schema.bases:read`;
    
    res.json({ authUrl });
  },

  // Handle OAuth callback
  handleCallback: async (req, res) => {
    try {
      const { code } = req.body;

      // Exchange code for access token
      const tokenResponse = await axios.post('https://airtable.com/oauth/access_token', {
        client_id: process.env.AIRTABLE_CLIENT_ID,
        client_secret: process.env.AIRTABLE_CLIENT_SECRET,
        redirect_uri: process.env.AIRTABLE_REDIRECT_URI,
        code,
        grant_type: 'authorization_code',
      });

      const { access_token, refresh_token } = tokenResponse.data;

      // Get user info from Airtable
      const userResponse = await axios.get('https://api.airtable.com/v0/meta/whoami', {
        headers: {
          'Authorization': `Bearer ${access_token}`,
        },
      });

      const airtableUser = userResponse.data;

      // Save or update user in database
      let user = await User.findOne({ airtableId: airtableUser.id });
      
      if (user) {
        user.accessToken = access_token;
        user.refreshToken = refresh_token;
        user.email = airtableUser.email;
        user.name = airtableUser.name;
      } else {
        user = new User({
          airtableId: airtableUser.id,
          email: airtableUser.email,
          name: airtableUser.name,
          accessToken: access_token,
          refreshToken: refresh_token,
        });
      }

      await user.save();

      // Generate JWT
      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

      res.json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      });
    } catch (error) {
      console.error('Auth callback error:', error);
      res.status(400).json({ message: 'Authentication failed' });
    }
  },

  // Get current user
  getCurrentUser: async (req, res) => {
    res.json({
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    });
  },
};

module.exports = authController;