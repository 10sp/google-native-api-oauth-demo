import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check for session ID in URL when component mounts
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlSessionId = urlParams.get('sessionId');
    
    if (urlSessionId) {
      // Remove sessionId from URL without reloading
      window.history.replaceState({}, document.title, window.location.pathname);
      setSessionId(urlSessionId);
      fetchUserInfo(urlSessionId);
    } else {
      // Check if we have a session ID in localStorage
      const storedSessionId = localStorage.getItem('sessionId');
      if (storedSessionId) {
        setSessionId(storedSessionId);
        fetchUserInfo(storedSessionId);
      } else {
        setLoading(false);
      }
    }
  }, []);

  const fetchUserInfo = async (currentSessionId) => {
    try {
      const response = await fetch(`/api/user?sessionId=${currentSessionId}`);
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        localStorage.setItem('sessionId', currentSessionId);
      } else {
        // Session might be invalid or expired
        localStorage.removeItem('sessionId');
        setSessionId(null);
        setUser(null);
      }
    } catch (err) {
      setError('Failed to fetch user information');
      console.error('Error fetching user info:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const response = await fetch('/auth/google/url');
      const data = await response.json();
      
      if (data.url) {
        // Redirect to Google OAuth URL
        window.location.href = data.url;
      } else {
        setError('Failed to get Google authentication URL');
      }
    } catch (err) {
      setError('Failed to initiate Google login');
      console.error('Error initiating Google login:', err);
    }
  };

  const handleLogout = async () => {
    if (sessionId) {
      try {
        await fetch('/api/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ sessionId }),
        });
      } catch (err) {
        console.error('Error during logout:', err);
      }
    }
    
    // Clear local state and storage
    setUser(null);
    setSessionId(null);
    localStorage.removeItem('sessionId');
  };

  if (loading) {
    return (
      <div className="App">
        <header className="App-header">
          <h1>Loading...</h1>
        </header>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>Google OAuth 2.0 Demo</h1>
        
        {error && (
          <div className="error-message">
            <p>Error: {error}</p>
          </div>
        )}
        
        {user ? (
          <div className="user-info">
            <h2>Welcome, {user.name}!</h2>
            <img src={user.picture} alt="Profile" className="profile-pic" />
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>User ID:</strong> {user.id}</p>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        ) : (
          <div className="login-container">
            <button onClick={handleGoogleLogin} className="google-login-btn">
              <span className="google-icon">🔍</span>
              Sign in with Google
            </button>
          </div>
        )}
      </header>
    </div>
  );
}

export default App;