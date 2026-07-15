import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

function ProfileSection({ user, setUser }) {
    const [isEditing, setIsEditing] = useState(false)
    const [formData, setFormData] = useState({
        name: user.name || '',
        bio: user.bio || '',
        profilePic: user.profilePic || ''
    })

    const handleUpdate = (e) => {
        e.preventDefault()
        axios.put(`http://localhost:3000/profile/update/${user.id}`, formData)
            .then(res => {
                const updatedUser = { ...user, ...res.data }
                setUser(updatedUser)
                localStorage.setItem('user', JSON.stringify(updatedUser))
                setIsEditing(false)
            })
            .catch(err => console.log(err))
    }

    const handleLogout = () => {
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        window.location.reload()
    }

    return (
        <div className="profile-section">
            <div className="profile-card">
                <img src={formData.profilePic} alt="Profile" className="profile-img" />
                {!isEditing ? (
                    <div className="profile-info">
                        <h2>{user.name || user.username}</h2>
                        <p className="profile-email">{user.email}</p>
                        <p className="profile-bio">{user.bio || 'No bio yet. Add one!'}</p>
                        <button className="edit-profile-btn" onClick={() => setIsEditing(true)}>Edit Profile</button>
                        <button className="logout-btn" onClick={handleLogout}>Logout</button>
                    </div>
                ) : (
                    <form onSubmit={handleUpdate} className="edit-profile-form">
                        <div className="input-group">
                            <label>Name</label>
                            <input 
                                type="text" 
                                value={formData.name} 
                                onChange={(e) => setFormData({...formData, name: e.target.value})} 
                            />
                        </div>
                        <div className="input-group">
                            <label>Bio</label>
                            <textarea 
                                value={formData.bio} 
                                onChange={(e) => setFormData({...formData, bio: e.target.value})} 
                            />
                        </div>
                        <div className="input-group">
                            <label>Profile Pic URL</label>
                            <input 
                                type="text" 
                                value={formData.profilePic} 
                                onChange={(e) => setFormData({...formData, profilePic: e.target.value})} 
                            />
                        </div>
                        <div className="profile-edit-actions">
                            <button type="submit" className="save-btn">Save</button>
                            <button type="button" className="cancel-btn" onClick={() => setIsEditing(false)}>Cancel</button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    )
}

export default ProfileSection
