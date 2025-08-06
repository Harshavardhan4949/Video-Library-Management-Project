import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminLogin.css'; // Import the CSS file

function AdminLogin() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const response = await axios.post('http://localhost:5000/api/auth/login', {
                username,
                password
            });
            
            localStorage.setItem('token', response.data.token);
            // Updated redirect path
            navigate('/admin/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
            console.error('Login error:', err);
        }
    };

    return (
        <div className="admin-login-container">
            <div className="admin-login-bg-elements">
                <div className="admin-login-blob admin-login-blob-1"></div>
                <div className="admin-login-blob admin-login-blob-2"></div>
                <div className="admin-login-blob admin-login-blob-3"></div>
            </div>

            <div className="admin-login-content">
                <div className="admin-login-card">
                    <div className="admin-login-form-container">
                        <div className="admin-login-header">
                            <h1 className="admin-login-title">Admin Login</h1>
                            <div className="admin-login-divider"></div>
                        </div>

                        <form onSubmit={handleSubmit} className="admin-login-form">
                            {error && (
                                <div className="admin-login-error">
                                    <p className="admin-login-error-text">{error}</p>
                                </div>
                            )}

                            <div className="admin-login-input-group">
                                <svg className="admin-login-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                </svg>
                                <input
                                    type="text"
                                    className="admin-login-input"
                                    placeholder="Username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="admin-login-input-group">
                                <svg className="admin-login-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                                </svg>
                                <input
                                    type="password"
                                    className="admin-login-input"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <button type="submit" className="admin-login-button">
                                Login
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminLogin;