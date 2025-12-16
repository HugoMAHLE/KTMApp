import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  Area,
  AreaChart
} from 'recharts'

const Metrics = () => {
  const { projectId } = useParams<{ projectId: string }>()
  const [activeTab, setActiveTab] = useState<'burndown' | 'burnup' | 'cfd' | 'velocity'>('burndown')

  // Mock data
  const burndownData = [
    { day: 'Day 1', ideal: 100, actual: 100 },
    { day: 'Day 2', ideal: 90, actual: 95 },
    { day: 'Day 3', ideal: 80, actual: 88 },
    { day: 'Day 4', ideal: 70, actual: 78 },
    { day: 'Day 5', ideal: 60, actual: 65 },
    { day: 'Day 6', ideal: 50, actual: 52 },
    { day: 'Day 7', ideal: 40, actual: 38 },
  ]

  const burnupData = [
    { day: 'Day 1', scope: 100, completed: 10 },
    { day: 'Day 2', scope: 100, completed: 25 },
    { day: 'Day 3', scope: 100, completed: 40 },
    { day: 'Day 4', scope: 100, completed: 55 },
    { day: 'Day 5', scope: 100, completed: 70 },
    { day: 'Day 6', scope: 100, completed: 85 },
    { day: 'Day 7', scope: 100, completed: 95 },
  ]

  const cfdData = [
    { day: 'Day 1', todo: 20, inProgress: 5, done: 0 },
    { day: 'Day 2', todo: 15, inProgress: 8, done: 2 },
    { day: 'Day 3', todo: 10, inProgress: 10, done: 5 },
    { day: 'Day 4', todo: 5, inProgress: 12, done: 8 },
    { day: 'Day 5', todo: 2, inProgress: 8, done: 15 },
    { day: 'Day 6', todo: 0, inProgress: 5, done: 20 },
    { day: 'Day 7', todo: 0, inProgress: 2, done: 23 },
  ]

  const velocityData = [
    { sprint: 'Sprint 1', velocity: 25 },
    { sprint: 'Sprint 2', velocity: 30 },
    { sprint: 'Sprint 3', velocity: 28 },
    { sprint: 'Sprint 4', velocity: 32 },
    { sprint: 'Sprint 5', velocity: 35 },
  ]

  const renderChart = () => {
    switch (activeTab) {
      case 'burndown':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={burndownData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="ideal" stroke="#8884d8" name="Ideal Burndown" />
              <Line type="monotone" dataKey="actual" stroke="#82ca9d" name="Actual Burndown" />
            </LineChart>
          </ResponsiveContainer>
        )
      case 'burnup':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={burnupData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="scope" stackId="1" stroke="#8884d8" fill="#8884d8" name="Scope" />
              <Area type="monotone" dataKey="completed" stackId="1" stroke="#82ca9d" fill="#82ca9d" name="Completed" />
            </AreaChart>
          </ResponsiveContainer>
        )
      case 'cfd':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={cfdData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="todo" stackId="1" stroke="#ff7300" fill="#ff7300" name="To Do" />
              <Area type="monotone" dataKey="inProgress" stackId="1" stroke="#387908" fill="#387908" name="In Progress" />
              <Area type="monotone" dataKey="done" stackId="1" stroke="#8884d8" fill="#8884d8" name="Done" />
            </AreaChart>
          </ResponsiveContainer>
        )
      case 'velocity':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={velocityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="sprint" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="velocity" fill="#8884d8" name="Velocity" />
            </BarChart>
          </ResponsiveContainer>
        )
      default:
        return null
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <Link to={`/projects/${projectId}`} className="text-blue-500 hover:underline">&larr; Back to Project</Link>
      </div>
      <h1 className="text-3xl font-bold mb-6">Project Metrics</h1>
      <div className="mb-6">
        <div className="flex space-x-4">
          <button
            onClick={() => setActiveTab('burndown')}
            className={`px-4 py-2 rounded ${activeTab === 'burndown' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          >
            Burndown
          </button>
          <button
            onClick={() => setActiveTab('burnup')}
            className={`px-4 py-2 rounded ${activeTab === 'burnup' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          >
            Burnup
          </button>
          <button
            onClick={() => setActiveTab('cfd')}
            className={`px-4 py-2 rounded ${activeTab === 'cfd' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          >
            CFD
          </button>
          <button
            onClick={() => setActiveTab('velocity')}
            className={`px-4 py-2 rounded ${activeTab === 'velocity' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          >
            Velocity
          </button>
        </div>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        {renderChart()}
      </div>
    </div>
  )
}

export default Metrics