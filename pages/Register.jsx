import { useState } from 'react';
import { Link } from 'react-router-dom';
import { API_URL } from '../api';

const Register = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSignup = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_URL}/api/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(typeof data === 'string' ? data : data.message || 'Could not create account');
            }
            alert('Signup successful! Your ID: ' + data.userId);
        } catch (err){
            alert('Signup failed: ' + (err.message === 'Failed to fetch'
                ? 'Cannot reach the API. Start it in another terminal with npm run server.'
                : err.message));
        }
    };
    return(
        <div
          className="ngilo-user auth-page"
          style={{
            backgroundImage: `linear-gradient(145deg, rgba(57, 22, 73, 0.34), rgba(224, 91, 72, 0.32), rgba(255, 169, 83, 0.3)), url("${process.env.PUBLIC_URL}/bg.png")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundAttachment: 'fixed',
          }}
        >
                <div className="user-login auth-card">
                    <h2>Sign Up</h2>
                    <form onSubmit={handleSignup}>
                        <label>Username</label>
                        <input type="text" placeholder="Username" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} required />
                        <label>Password</label>
                        <input type="password" placeholder="Password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} required />
                        <button type="submit">Sign Up</button>
                    </form>
                    <Link to="/login">Go Back to Log In</Link>
                </div>
        </div>
    )
}

export default Register
