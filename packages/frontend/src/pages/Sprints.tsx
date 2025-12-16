import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'

interface Sprint {
  id: number
  name: string
  startDate: string
  endDate: string
  status: 'planning' | 'active' | 'completed'
  goal: string
}

const Sprints = () => {
  const { projectId } = useParams<{ projectId: string }>()

  const [sprints, setSprints] = useState<Sprint[]>([
    {
      id: 1,
      name: 'Sprint 1',
      startDate: '2023-01-01',
      endDate: '2023-01-14',
      status: 'completed',
      goal: 'Complete initial setup'
    },
    {
      id: 2,
      name: 'Sprint 2',
      startDate: '2023-01-15',
      endDate: '2023-01-28',
      status: 'active',
      goal: 'Implement core features'
    },
    {
      id: 3,
      name: 'Sprint 3',
      startDate: '2023-02-01',
      endDate: '2023-02-14',
      status: 'planning',
      goal: 'Add advanced features'
    }
  ])

  const [newSprint, setNewSprint] = useState({
    name: '',
    startDate: '',
    endDate: '',
    goal: ''
  })

  const handleCreateSprint = () => {
    if (newSprint.name && newSprint.startDate && newSprint.endDate && newSprint.goal) {
      const sprint: Sprint = {
        id: sprints.length + 1,
        ...newSprint,
        status: 'planning'
      }
      setSprints([...sprints, sprint])
      setNewSprint({ name: '', startDate: '', endDate: '', goal: '' })
    }
  }

  const startSprint = (id: number) => {
    setSprints(sprints.map(sprint =>
      sprint.id === id ? { ...sprint, status: 'active' } : sprint
    ))
  }

  const completeSprint = (id: number) => {
    setSprints(sprints.map(sprint =>
      sprint.id === id ? { ...sprint, status: 'completed' } : sprint
    ))
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <Link to={`/projects/${projectId}`} className="text-blue-500 hover:underline">&larr; Back to Project</Link>
      </div>
      <h1 className="text-3xl font-bold mb-6">Sprints Management</h1>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">Create New Sprint</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <input
            type="text"
            placeholder="Sprint Name"
            value={newSprint.name}
            onChange={(e) => setNewSprint({ ...newSprint, name: e.target.value })}
            className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="date"
            value={newSprint.startDate}
            onChange={(e) => setNewSprint({ ...newSprint, startDate: e.target.value })}
            className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="date"
            value={newSprint.endDate}
            onChange={(e) => setNewSprint({ ...newSprint, endDate: e.target.value })}
            className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            placeholder="Sprint Goal"
            value={newSprint.goal}
            onChange={(e) => setNewSprint({ ...newSprint, goal: e.target.value })}
            className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          onClick={handleCreateSprint}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Create Sprint
        </button>
      </div>

      <div className="space-y-4">
        {sprints.map(sprint => (
          <div key={sprint.id} className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold">{sprint.name}</h3>
                <p className="text-gray-600">{sprint.startDate} - {sprint.endDate}</p>
                <p className="text-sm text-gray-500 mt-1">Goal: {sprint.goal}</p>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 rounded text-sm ${
                  sprint.status === 'planning' ? 'bg-gray-100 text-gray-800' :
                  sprint.status === 'active' ? 'bg-green-100 text-green-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {sprint.status}
                </span>
                {sprint.status === 'planning' && (
                  <button
                    onClick={() => startSprint(sprint.id)}
                    className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
                  >
                    Start
                  </button>
                )}
                {sprint.status === 'active' && (
                  <button
                    onClick={() => completeSprint(sprint.id)}
                    className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                  >
                    Complete
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Sprints