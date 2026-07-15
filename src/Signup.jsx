import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'
import './App.css'

function Signup() {
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleSignup = (e) => {
        e.preventDefault()
        axios.post('http://localhost:3000/register', { username, email, password })
            .then(res => {
                navigate('/login')
            })
            .catch(err => {
                setError(err.response?.data?.error || 'Signup failed')
            })
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Create Account ✨</h2>


                <form onSubmit={handleSignup}>
                    <div className="input-group">
                        <label>Username</label>
                        <input type="text"
                            placeholder="Pick a username"
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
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
                            placeholder="Create a password"
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    {error && <p className="error-msg">{error}</p>}
                    <button type="submit" className="auth-btn">Signup</button>
                </form>
                <p className="auth-footer">
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </div>
        </div>
    )
}

export default Signup
