# Google OAuth 2.0 Full-Stack Application

This application demonstrates a complete Google Sign-In implementation using OAuth 2.0 without third-party libraries like Firebase, Passport.js, or Auth0.

## Tech Stack
- Frontend: React.js
- Backend: Node.js with Express

## Features
- Google OAuth 2.0 authentication flow
- User profile display (name, email, profile picture)
- Session management with timeout
- Secure state parameter for CSRF protection
- Logout functionality
- Error handling

## How the OAuth 2.0 Flow Works

1. **Frontend Request**: User clicks "Sign in with Google", frontend requests OAuth URL from backend
2. **OAuth URL Generation**: Backend generates Google OAuth URL with state parameter for CSRF protection
3. **User Authentication**: User is redirected to Google's authentication page
4. **Authorization Code**: After successful authentication, Google redirects back with authorization code
5. **Token Exchange**: Backend exchanges authorization code for access and ID tokens
6. **User Info Retrieval**: Backend fetches user information using the access token
7. **Session Creation**: Backend creates a session and redirects user back to frontend with session ID
8. **User Display**: Frontend displays user information and manages session

## Security Features
- CSRF protection using state parameter
- Session timeout (30 minutes)
- Validation of authorization codes
- Prevention of replay attacks

## Setup Instructions

### 1. Prerequisites
- Node.js (v14 or higher)
- Google Cloud Platform account

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth 2.0 Client IDs"
5. Set application type to "Web application"
6. Add authorized redirect URI: `http://localhost:5000/auth/google/callback`
7. Note your Client ID and Client Secret

### 4. Environment Configuration
Create `.env` file in the `server` directory:
```env
GOOGLE_CLIENT_ID=your_actual_client_id
GOOGLE_CLIENT_SECRET=your_actual_client_secret
PORT=5000
```

### 5. Running the Application

For development:
```bash
npm run dev
```

This will start both the frontend (on port 3000) and backend (on port 5000) servers.

For production:
1. Build the frontend:
```bash
npm run build
```

2. Start the backend server:
```bash
npm start
```

## API Endpoints

- `GET /auth/google/url` - Get Google OAuth URL
- `GET /auth/google/callback` - Handle OAuth callback from Google
- `GET /api/user` - Get user info by session ID
- `POST /api/logout` - Logout user by session ID

## Files Structure
```
userexly.com/
├── client/                 # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js          # Main application component
│   │   ├── App.css         # Application styles
│   │   ├── index.js        # React entry point
│   │   └── index.css       # Global styles
│   └── package.json
├── server/                 # Node.js/Express backend
│   ├── server.js           # Main server file
│   ├── test.js             # Test file
│   ├── .env                # Environment variables
│   └── package.json
├── .env.example           # Example environment file
├── README.md              # Main documentation
├── SETUP_INSTRUCTIONS.md  # This file
└── package.json           # Root package file
```

## Troubleshooting

1. **CORS Issues**: Make sure your Google OAuth redirect URI matches exactly what's configured in Google Cloud Console
2. **Invalid Grant Error**: Check that your client ID and secret are correct
3. **Session Issues**: Sessions expire after 30 minutes of inactivity

## Important Notes

- This implementation uses in-memory storage for sessions. In production, use a proper session store like Redis
- The application includes CSRF protection using state parameters
- Access tokens are exchanged securely on the backend
- User information is fetched directly from Google's userinfo endpoint