import React from 'react'
import axios from 'axios'
import { BsPlusLg } from 'react-icons/bs'

function Create({ setTodos, userId, userName, allUsers }) {
  const [task, setTask] = React.useState('')
  const [assignedTo, setAssignedTo] = React.useState(userName || '')

  const addTask = () => {
    if (task.trim()) {
      axios.post('http://localhost:3000/add', { 
        task, 
        userId,
        assignedTo: assignedTo || undefined 
      })
        .then(result => {
          setTodos(prev => [...prev, result.data])
          setTask('')
          setAssignedTo(userName || '')
        })
        .catch(err => {
          console.log(err)
          alert("Failed to add task. Please check if the server is running.")
        })
    }
  }

  return (
    <div className="create-form-horizontal" style={{
      display: 'flex',
      gap: '1rem',
      background: 'white',
      padding: '1.5rem',
      borderRadius: '12px',
      boxShadow: 'var(--shadow-sm)',
      border: '1px solid var(--border-color)'
    }}>
      <div style={{flex: 2}}>
        <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: '600'}}>Task Description</label>
        <input
          type="text"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addTask()}
          placeholder="What needs to be done?"
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            outline: 'none'
          }}
        />
      </div>
      <div style={{flex: 1}}>
        <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: '600'}}>Assign To</label>
        <select
          value={assignedTo}
          onChange={(e) => setAssignedTo(e.target.value)}
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            outline: 'none',
            background: 'white'
          }}
        >
          <option value="">Select User</option>
          {allUsers.map(u => (
            <option key={u._id} value={u.name || u.username}>
              {u.name || u.username}
            </option>
          ))}
        </select>
      </div>
      <div style={{display: 'flex', alignItems: 'flex-end'}}>
        <button 
          type="button" 
          onClick={addTask}
          className="add-task-btn"
          style={{height: '42px'}}
        >
          <BsPlusLg /> Add Task
        </button>
      </div>
    </div>
  )
}

export default Create
