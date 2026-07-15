import React, { useState, useEffect } from 'react'
import Create from './Create'
import Chart from './Chart'
import axios from 'axios'
import { 
  BsClipboardCheck, 
  BsGrid3X3Gap, 
  BsListTask, 
  BsPeople, 
  BsSearch, 
  BsPlusLg,
  BsThreeDotsVertical,
  BsTrash,
  BsCalendar4Event,
  BsCheckCircle
} from 'react-icons/bs'

function Home() {
  const [todos, setTodos] = useState([])
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')))
  const [activeTab, setActiveTab] = useState('Board')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterUser, setFilterUser] = useState('All Users')
  const [showCreate, setShowCreate] = useState(false)
  const [allUsers, setAllUsers] = useState([])

  const statuses = ['Pending', 'Running', 'Completed', 'Closed']

  useEffect(() => {
    if (user && user.id) {
      // Fetch tasks
      axios.get(`http://localhost:3000/get/${user.id}`)
        .then(result => {
          const normalizedTodos = result.data.map(todo => ({
            ...todo,
            status: todo.status || 'Pending',
            assignedTo: todo.assignedTo || user.name || user.username,
            dueDate: todo.dueDate || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          }))
          setTodos(normalizedTodos)
        })
        .catch(err => console.log(err))

      // Fetch all users
      console.log("Fetching users from server...")
      axios.get('http://localhost:3000/users')
        .then(res => {
          console.log("Users fetched successfully:", res.data)
          setAllUsers(res.data)
        })
        .catch(err => {
          console.error("Error fetching users:", err)
        })
    }
  }, [user])

  const refreshUsers = () => {
    axios.get('http://localhost:3000/users')
      .then(res => setAllUsers(res.data))
      .catch(err => console.error(err))
  }

  const handleDelete = (id) => {
    axios.delete(`http://localhost:3000/delete/${id}`)
      .then(() => setTodos(todos.filter(todo => todo._id !== id)))
      .catch(err => console.log(err))
  }

  const handleStatusChange = (id, newStatus) => {
    axios.put(`http://localhost:3000/update/${id}`, { status: newStatus })
      .then(() => setTodos(todos.map(todo => todo._id === id ? { ...todo, status: newStatus } : todo)))
      .catch(err => console.log(err))
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return '🟡';
      case 'Running': return '🔵';
      case 'Completed': return '🟢';
      case 'Closed': return '🔴';
      default: return '';
    }
  };

  const getNextStatus = (currentStatus) => {
    const currentIndex = statuses.indexOf(currentStatus);
    if (currentIndex < statuses.length - 1) {
      return statuses[currentIndex + 1];
    }
    return null;
  };

  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    window.location.reload()
  }

  const filteredTodos = todos.filter(todo => {
    const matchesSearch = todo.task.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesUser = filterUser === 'All Users' || todo.assignedTo === filterUser
    return matchesSearch && matchesUser
  })

  // Get unique assignees for the filter
  const uniqueAssignees = Array.from(new Set(todos.map(t => t.assignedTo))).filter(Boolean)

  const handleAddMember = () => {
    const name = prompt("Enter the name of the new team member:")
    if (name && name.trim()) {
      // Create a UNIQUE dummy user for task assignment
      const uniqueId = Math.floor(Math.random() * 10000)
      const dummyEmail = `${name.toLowerCase().replace(/\s+/g, '')}${uniqueId}@taskmanager.com`
      
      axios.post('http://localhost:3000/register', { 
        username: name, 
        name: name, 
        email: dummyEmail, 
        password: 'placeholder_password' 
      })
        .then(() => {
          alert(`Successfully added ${name} to the team!`)
          refreshUsers()
        })
        .catch(err => {
          console.log(err)
          alert("Failed to add member. They might already exist or there was a server error.")
        })
    }
  }

  const getInitials = (name) => {
    if (!name) return '?'
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  return (
    <div className="dashboard-root">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-left">
          <div className="logo">
            <BsClipboardCheck />
            <span>Task Manager</span>
          </div>
          <div className="nav-tabs">
            <div className={`nav-tab ${activeTab === 'Board' ? 'active' : ''}`} onClick={() => setActiveTab('Board')}>
              <BsGrid3X3Gap /> Board
            </div>
            <div className={`nav-tab ${activeTab === 'Tasks' ? 'active' : ''}`} onClick={() => setActiveTab('Tasks')}>
              <BsListTask /> All Tasks
            </div>
            <div className={`nav-tab ${activeTab === 'Users' ? 'active' : ''}`} onClick={() => setActiveTab('Users')}>
              <BsPeople /> Users
            </div>
          </div>
        </div>
        <div className="nav-right">
          <div className="user-profile-nav" onClick={handleLogout} title="Click to Logout">
            <span className="nav-username">{user.name || user.username}</span>
            <div className="nav-avatar">
              {getInitials(user.name || user.username)}
            </div>
          </div>
        </div>
      </nav>

      <div className="home-container">
        {/* Board Header */}
        <div className="board-header">
          <div className="board-title">
            <h1>Task Board</h1>
            <p>Organize and track tasks by status</p>
          </div>
          <div className="board-controls">
            <div className="search-box">
              <BsSearch className="search-icon" />
              <input 
                type="text" 
                placeholder="Search tasks..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <select 
              className="filter-select" 
              value={filterUser} 
              onChange={(e) => setFilterUser(e.target.value)}
            >
              <option>All Users</option>
              {allUsers.map(u => (
                <option key={u._id} value={u.name || u.username}>{u.name || u.username}</option>
              ))}
            </select>
            <button className="add-task-btn" onClick={() => setShowCreate(!showCreate)}>
              <BsPlusLg /> Add Task
            </button>
          </div>
        </div>

        {showCreate && (
          <div className="create-section-wrapper" style={{marginBottom: '2rem'}}>
             <Create 
                setTodos={setTodos} 
                userId={user.id} 
                userName={user.name || user.username} 
                allUsers={allUsers}
             />
          </div>
        )}

        {/* Kanban Board */}
        <div className="todos-container">
          {statuses.map(status => {
            const statusTodos = filteredTodos.filter(todo => todo.status === status);
            return (
              <div key={status} className={`status-group ${status.toLowerCase()}`}>
                <div className="status-header">
                  <div className="status-title">
                    {status}
                    <span className="status-count">{statusTodos.length}</span>
                  </div>
                  <BsThreeDotsVertical />
                </div>

                <div className="task-list">
                  {statusTodos.map(todo => (
                    <div key={todo._id} className="todo-item">
                      <div className="card-actions">
                        <button className="action-btn delete" onClick={() => handleDelete(todo._id)} title="Delete Task">
                          <BsTrash />
                        </button>
                        {getNextStatus(todo.status) && (
                          <button className="action-btn" onClick={() => handleStatusChange(todo._id, getNextStatus(todo.status))} title={`Move to ${getNextStatus(todo.status)}`}>
                            <BsCheckCircle />
                          </button>
                        )}
                      </div>
                      
                      <span className="todo-task">{todo.task}</span>
                      
                      <div className="card-meta">
                        <div className="assigned-to">
                          <div className="user-avatar-small">
                            {getInitials(todo.assignedTo)}
                          </div>
                          <span>Assigned to <strong>{todo.assignedTo}</strong></span>
                        </div>
                        <div className="due-date">
                          <BsCalendar4Event />
                          <span>{todo.dueDate}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button className="add-card-btn" onClick={() => setShowCreate(true)}>
                  <BsPlusLg /> Add Task
                </button>
              </div>
            );
          })}
        </div>

        {/* Team Members Section */}
        <div className="team-section">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
            <h2>Team Members</h2>
            <button onClick={refreshUsers} className="action-btn" title="Refresh team list">🔄</button>
          </div>
          <div className="team-grid">
            <div 
              className={`team-member-card ${filterUser === 'All Users' ? 'active-filter' : ''}`}
              onClick={() => setFilterUser('All Users')}
              style={{cursor: 'pointer'}}
            >
              <div className="nav-avatar" style={{width: '45px', height: '45px', background: 'var(--primary-color)', color: 'white'}}>
                <BsPeople />
              </div>
              <div className="member-info">
                <h4>Everyone</h4>
                <p>{todos.length} tasks total</p>
              </div>
            </div>

            {allUsers.map((u, index) => {
              const displayName = u.name || u.username
              const count = todos.filter(t => t.assignedTo === displayName).length
              const colors = [
                {bg: 'var(--pending-bg)', text: 'var(--pending-color)'},
                {bg: 'var(--running-bg)', text: 'var(--running-color)'},
                {bg: 'var(--completed-bg)', text: 'var(--completed-color)'}
              ]
              const color = colors[index % colors.length]
              
              return (
                <div 
                  key={u._id} 
                  className={`team-member-card ${filterUser === displayName ? 'active-filter' : ''}`}
                  onClick={() => setFilterUser(displayName)}
                  style={{cursor: 'pointer'}}
                >
                  <div className="nav-avatar" style={{width: '45px', height: '45px', background: color.bg, color: color.text}}>
                    {u.profilePic ? <img src={u.profilePic} style={{width: '100%', height: '100%', borderRadius: '50%'}} /> : getInitials(displayName)}
                  </div>
                  <div className="member-info">
                    <h4>{displayName}</h4>
                    <p>{count} tasks</p>
                  </div>
                </div>
              )
            })}

            <div 
              className="team-member-card add-member-card"
              onClick={handleAddMember}
              style={{cursor: 'pointer', borderStyle: 'dashed'}}
            >
              <div className="nav-avatar" style={{width: '45px', height: '45px', background: '#f1f5f9', color: 'var(--text-muted)'}}>
                <BsPlusLg />
              </div>
              <div className="member-info">
                <h4>Add Member</h4>
                <p>New team mate</p>
              </div>
            </div>
          </div>
        </div>

        <div style={{marginTop: '4rem'}}>
          <Chart todos={todos} />
        </div>
      </div>
    </div>
  )
}

export default Home
