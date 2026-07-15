import React from 'react'
import { Pie } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

function Chart({ todos }) {
  const pending = todos.filter(todo => todo.status === "Pending").length
  const running = todos.filter(todo => todo.status === "Running").length
  const completed = todos.filter(todo => todo.status === "Completed").length
  const closed = todos.filter(todo => todo.status === "Closed").length

  const data = {
    labels: ['Pending', 'Running', 'Completed', 'Closed'],
    datasets: [
      {
        data: [pending, running, completed, closed],
        backgroundColor: ['#FFD700', '#4169E1', '#32CD32', '#eb5d44']
      }
    ]
  }
  
  return (
    <div className="chart-container">
      <h2>📊 Task Statistics</h2>
      <Pie data={data} options={{ responsive: true, maintainAspectRatio: true }} />
    </div>
  )
}

export default Chart