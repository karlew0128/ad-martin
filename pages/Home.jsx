import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GenerateLink from '../components/GenerateLink';
import Message from '../components/Message';
import Inbox from './Inbox';
import Profile from './Profile';
import { API_URL } from '../api';


function Home() {
    const navigate = useNavigate();
    const [greeting, setGreeting] = useState('');
    const [username, setUsername] = useState('User');
    const [showComponent, setShowComponent] = useState(null);
    const recipientCode = new URLSearchParams(window.location.search).get('recipient');

    useEffect(() => {
      if (recipientCode) setShowComponent('message');
    }, [recipientCode]);

    const handleLogout = () => {
      localStorage.removeItem('user');
      navigate('/login', { replace: true });
    };

    useEffect(() => {
      const hour = new Date().getHours();
      setGreeting(
        hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon': 'Good Evening'
      );

      const storedUser = JSON.parse(localStorage.getItem('user'));
      if (storedUser && storedUser.userId) {
        fetch(`${API_URL}/api/user/${storedUser.userId}`)
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch user');
          return res.json();
        })
        .then((data) => setUsername(data.username))
        .catch(() => {
          setUsername(storedUser.username || 'User');
        });
      }
    }, []);

    return (
      <div
        className="home-page"
        style={{ backgroundImage: `linear-gradient(180deg, rgba(57, 22, 73, 0.28) 0%, rgba(226, 91, 72, 0.34) 52%, rgba(255, 169, 83, 0.38) 100%), url("${process.env.PUBLIC_URL}/hbg.png")` }}
      >
        <div className="home-content">
        <main className="home-panel">
        <button onClick={handleLogout} style={{ float: 'right', padding: '8px 16px' }}>Logout
        </button>
        <h1>{greeting}, {username}!</h1>
        <p>What would you like to do?</p>

        <button
         onClick={() => setShowComponent('message')}
         style={{ marginRight: '1rem', padding: '10px 20px' }}
        >
          Send Anonymous Message
        </button>

        <button
         onClick={() => setShowComponent('generate')}
         style={{ padding: '10px 20px' }}
         >
          Generate Link
         </button>

        <button
         onClick={() => setShowComponent('inbox')}
         style={{ marginLeft: '1rem', padding: '10px 20px' }}
        >
          Inbox
        </button>

        <button
         onClick={() => setShowComponent('profile')}
         style={{ marginLeft: '1rem', padding: '10px 20px' }}
        >
          Profile
        </button>

         <div className="user-msg" style={{ marginTop: '2rem' }}>
           {showComponent === 'generate' && <GenerateLink />}
           {showComponent === 'message' && <Message recipientCode={recipientCode} />}
           {showComponent === 'inbox' && <Inbox onBack={() => setShowComponent(null)} />}
           {showComponent === 'profile' && <Profile onBack={() => setShowComponent(null)} />}
         </div>
         </main>
        </div>
      </div>
    );
  }

export default Home;
