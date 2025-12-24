const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the React app
app.use(express.static(path.join(__dirname, '../client/build')));

// Google OAuth 2.0 configuration
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || `http://localhost:5000/auth/google/callback`;

// In-memory storage for user sessions (in production, use a proper session store)
const sessions = new Map();

// Generate a random state for CSRF protection
function generateState() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Route to get Google OAuth URL
app.get('/auth/google/url', (req, res) => {
  const state = generateState();
  
  // Store state temporarily (in production, use a proper store with expiration)
  setTimeout(() => sessions.delete(`state_${state}`), 5 * 60 * 1000); // 5 minutes
  sessions.set(`state_${state}`, { createdAt: Date.now() });
  
  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
    `client_id=${GOOGLE_CLIENT_ID}&` +
    `redirect_uri=${encodeURIComponent(GOOGLE_REDIRECT_URI)}&` +
    `response_type=code&` +
    `scope=openid profile email&` +
    `state=${state}`;
  
  res.json({ url: googleAuthUrl });
});

// Callback route to handle the authorization code
app.get('/auth/google/callback', async (req, res) => {
  const { code, state } = req.query;
  
  // Verify state parameter to prevent CSRF
  if (!state || !sessions.has(`state_${state}`)) {
    return res.status(400).send('Invalid state parameter');
  }
  
  // Remove the state to prevent replay attacks
  sessions.delete(`state_${state}`);
  
  if (!code) {
    return res.status(400).send('Authorization code not found');
  }
  
  try {
    // Exchange authorization code for access token
    const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      code: code,
      redirect_uri: GOOGLE_REDIRECT_URI,
      grant_type: 'authorization_code'
    }, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });
    
    const { access_token, id_token } = tokenResponse.data;
    
    // Verify the ID token to get user information
    const userInfoResponse = await axios.get(`https://www.googleapis.com/oauth2/v1/userinfo?access_token=${access_token}`);
    const userInfo = userInfoResponse.data;
    
    // Create a session for the user
    const sessionId = generateState();
    sessions.set(`session_${sessionId}`, {
      user: {
        id: userInfo.id,
        name: userInfo.name,
        email: userInfo.email,
        picture: userInfo.picture
      },
      createdAt: Date.now()
    });
    
    // Redirect to the frontend with the session ID
    res.redirect(`http://localhost:3000/auth/success?sessionId=${sessionId}`);
  } catch (error) {
    console.error('Error during Google OAuth callback:', error.response?.data || error.message);
    res.status(500).send('Authentication failed');
  }
});

// Route to get user info using session ID
app.get('/api/user', (req, res) => {
  const { sessionId } = req.query;
  
  if (!sessionId) {
    return res.status(401).json({ error: 'Session ID not provided' });
  }
  
  const sessionKey = `session_${sessionId}`;
  const session = sessions.get(sessionKey);
  
  if (!session) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
  
  // Check if session is expired (30 minutes)
  if (Date.now() - session.createdAt > 30 * 60 * 1000) {
    sessions.delete(sessionKey);
    return res.status(401).json({ error: 'Session expired' });
  }
  
  res.json(session.user);
});

// Route to logout
app.post('/api/logout', (req, res) => {
  const { sessionId } = req.body;
  
  if (sessionId) {
    sessions.delete(`session_${sessionId}`);
  }
  
  res.json({ message: 'Logged out successfully' });
});

// Serve the React app for any other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});