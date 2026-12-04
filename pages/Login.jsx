import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../api';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin =async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await fetch(`${API_URL}/api/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {

                localStorage.setItem('user', JSON.stringify(data));
                navigate('/home');
            } else {
                setError(data.message || 'Invalid username or password');
            }
        } catch (err) {
            setError('Server error. Please try again later.');
        }
    };

    return (
        <div
            className='ngilo-user auth-page'
            style={{
                backgroundImage: `linear-gradient(145deg, rgba(57, 22, 73, 0.34), rgba(224, 91, 72, 0.32), rgba(255, 169, 83, 0.3)), url("${process.env.PUBLIC_URL}/bg.png")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                backgroundAttachment: 'fixed',
            }}
        >
            <div className='user-login auth-card'>
                <h2>Log In</h2>
                <form onSubmit={handleLogin}>
                    <label>Username</label>
                    <input
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    />

                    <label>Password</label>
                    <input 
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    />

                    <button className='user-btn' type="submit">Log In</button>
                </form>

                {error && <p className="form-error">{error}</p>}

                <button className='back auth-link'
                    onClick={() => navigate('/register')}>Sign up!</button>
            </div>
        </div>
    );
};

export default Login;
