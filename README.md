# Google OAuth 2.0 Full-Stack App

This is a simple full-stack application that demonstrates Google Sign-In using OAuth 2.0 directly without third-party libraries like Firebase, Passport.js, or Auth0.

## Tech Stack

- Frontend: React.js
- Backend: Node.js with Express

## Features

- Google OAuth 2.0 authentication
- User profile information display (name, email, profile picture)
- Session management
- Logout functionality
- Error handling

## Setup Instructions

### 1. Install Dependencies

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Google OAuth Configuration

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" and create an OAuth 2.0 Client ID
5. Add the following redirect URI: `http://localhost:5000/auth/google/callback`
6. Download the credentials and note your Client ID and Client Secret

### 3. Environment Variables

Create a `.env` file in the `server` directory with the following:

```env
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
PORT=5000
```

### 4. Run the Application

```bash
# Terminal 1: Start the backend server
cd server
npm start

# Terminal 2: Start the frontend (in development mode)
cd client
npm start
```

The application will be available at `http://localhost:3000`

## How It Works

1. The frontend requests a Google OAuth URL from the backend
2. The user is redirected to Google's authentication page
3. After successful authentication, Google redirects back with an authorization code
4. The backend exchanges the authorization code for an access token
5. The backend uses the access token to get user information from Google
6. The backend creates a session and redirects the user back to the frontend
7. The frontend stores the session ID and displays user information

## Security Features

- CSRF protection using state parameter
- Session timeout (30 minutes)
- Proper validation of authorization codes
- Prevention of replay attacks

## Project Structure

```
userexly.com/
├── client/           # React frontend
│   ├── public/
│   └── src/
│       ├── App.js
│       ├── App.css
│       └── index.js
└── server/           # Node.js/Express backend
    ├── server.js
    └── package.json
```