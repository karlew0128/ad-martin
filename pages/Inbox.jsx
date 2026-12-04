import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../api';

function Inbox({ onBack }) {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('Loading your messages...');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    let user;

    try {
      user = JSON.parse(localStorage.getItem('user') || 'null');
    } catch (error) {
      user = null;
    }

    if (!user?.userId) {
      navigate('/login', { replace: true });
      return () => { cancelled = true; };
    }

    const loadInbox = async (isInitialLoad = false) => {
      try {
        const response = await fetch(`${API_URL}/api/messages/${encodeURIComponent(user.userId)}`);
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || 'Unable to load your inbox.');
        if (cancelled) return;
        const inboxMessages = Array.isArray(data)
          ? data.map((item, index) => ({
              ...item,
              messageId: item.messageId ?? item.id ?? `${item.createdAt ?? item.timestamp ?? 'message'}-${index}`,
              createdAt: item.createdAt ?? item.timestamp,
            }))
          : Array.isArray(data.messages) ? data.messages : [];
        try {
          localStorage.setItem(`ngilo-seen-messages-${user.userId}`, JSON.stringify(inboxMessages.map((item) => item.messageId)));
        } catch (error) {}
        setMessages(inboxMessages);
        setStatus(inboxMessages.length ? '' : 'No messages yet. Share your link to receive anonymous messages.');
      } catch (error) {
        if (!cancelled) setStatus(error.message || 'Could not connect to the server.');
      } finally {
        if (!cancelled && isInitialLoad) setLoading(false);
      }
    };

    loadInbox(true);
    const refreshTimer = window.setInterval(() => loadInbox(), 10000);

    return () => {
      cancelled = true;
      window.clearInterval(refreshTimer);
    };
  }, [navigate]);

  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '2rem 1rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
        <h1>Inbox</h1>
        <button
          type="button"
          onClick={() => (onBack ? onBack() : navigate('/home'))}
          style={{ padding: '8px 12px', cursor: 'pointer' }}
        >
          Back to home
        </button>
      </header>

      {status && <p role={loading ? 'status' : 'alert'}>{status}</p>}

      {!loading && messages.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 12 }}>
          {messages.map((item) => (
            <li key={item.messageId ?? `${item.createdAt ?? 'message'}-${item.message}`} style={{ padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
              <p style={{ marginTop: 0, whiteSpace: 'pre-wrap' }}>{item.message}</p>
              <time dateTime={item.createdAt} style={{ color: '#666', fontSize: '0.875rem' }}>
                {item.createdAt && !Number.isNaN(Date.parse(item.createdAt))
                  ? new Date(item.createdAt).toLocaleString()
                  : 'Date unavailable'}
              </time>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default Inbox;

