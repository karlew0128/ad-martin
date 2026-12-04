import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../api';
import Inbox from './Inbox';

function Profile({ onBack }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('User');
  const [newMessages, setNewMessages] = useState(null);
  const [error, setError] = useState('');
  const [showInbox, setShowInbox] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let user;
    try {
      user = JSON.parse(localStorage.getItem('user') || 'null');
    } catch (parseError) {
      user = null;
    }

    if (!user?.userId) {
      navigate('/login', { replace: true });
      return () => { cancelled = true; };
    }

    setUsername(user.username || 'User');
    fetch(`${API_URL}/api/messages/${encodeURIComponent(user.userId)}`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || 'Unable to load your messages.');
        return Array.isArray(data) ? data : Array.isArray(data.messages) ? data.messages : [];
      })
      .then((messages) => {
        if (cancelled) return;
        const seenKey = `ngilo-seen-messages-${user.userId}`;
        let seenIds = [];
        try {
          seenIds = JSON.parse(localStorage.getItem(seenKey) || '[]');
        } catch (parseError) {
          seenIds = [];
        }
        const seen = new Set(seenIds);
        setNewMessages(messages.filter((message) => !seen.has(message.messageId)).length);
      })
      .catch((fetchError) => {
        if (!cancelled) {
          setError(fetchError.message || 'Could not connect to the server.');
          setNewMessages(0);
        }
      });

    return () => { cancelled = true; };
  }, [navigate]);

  if (showInbox) {
    return <Inbox onBack={() => setShowInbox(false)} />;
  }

  return (
    <main className="profile-panel">
      <header className="profile-header">
        <div>
          <p className="profile-eyebrow">YOUR ACCOUNT</p>
          <h1>Profile</h1>
        </div>
        <button className="sunset-button profile-back" type="button" onClick={onBack || (() => navigate('/home'))}>
          Back to home
        </button>
      </header>

      <section className="profile-card" aria-label="Profile summary">
        <div className="profile-avatar" aria-hidden="true">{username.charAt(0).toUpperCase()}</div>
        <div className="profile-details">
          <p className="profile-label">Username</p>
          <h2>{username}</h2>
        </div>
      </section>

      <section className="message-count-card" aria-live="polite">
        <div>
          <p className="profile-label">New messages</p>
          <p className="message-count-caption">Messages waiting in your inbox</p>
        </div>
        <span className="message-count-badge">
          {newMessages === null ? '…' : newMessages > 99 ? '99+' : newMessages}
        </span>
      </section>
      {error && <p className="profile-error" role="alert">{error}</p>}
      <button className="sunset-button profile-inbox-button" type="button" onClick={() => setShowInbox(true)}>
        Open inbox
      </button>
    </main>
  );
}

export default Profile;
