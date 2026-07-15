import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'
import './App.css'

function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleLogin = (e) => {
        e.preventDefault()
        axios.post('http://localhost:3000/login', { email, password })
            .then(res => {
                localStorage.setItem('user', JSON.stringify(res.data.user))
                localStorage.setItem('token', res.data.token)
                window.location.href = '/'
            })
            .catch(err => {
                setError(err.response?.data?.message || 'Login failed')
            })
    }

    const handleGuestLogin = () => {

        // Automatically login with a demo account
        axios.post('http://localhost:3000/login', { email: 'guest@example.com', password: 'guestpassword' })
            .then(res => {
                localStorage.setItem('user', JSON.stringify(res.data.user))
                localStorage.setItem('token', res.data.token)
                window.location.href = '/'
            })
            .catch(err => {
                // If demo account doesn't exist, register it first
                axios.post('http://localhost:3000/register', { username: 'Guest User', email: 'guest@example.com', password: 'guestpassword' })
                    .then(() => handleGuestLogin())
                    .catch(() => setError('Guest login temporarily unavailable'))
            })
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Welcome Back! </h2>
                <p>Login to manage your tasks</p>
                <form onSubmit={handleLogin}>
                    <div className="input-group">
                        <label>Email</label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="input-group">
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    {error && <p className="error-msg">{error}</p>}
                    <button type="submit" className="auth-btn">Login</button>
                </form>
                <div className="divider"><span>OR</span></div>
                <button type="button" className="guest-btn" onClick={handleGuestLogin}>✨ Login as Guest</button>
                <p className="auth-footer">
                    Don't have an account? <Link to="/signup">Signup</Link>
                </p>
            </div>
        </div>
    )
}


export default Login
