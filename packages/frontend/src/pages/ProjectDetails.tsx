import { useParams, Link } from 'react-router-dom'
import { useProject } from '../hooks/useProjects'

const ProjectDetails = () => {
  const { id } = useParams<{ id: string }>()
  const { data: project, isLoading, error } = useProject(id!)

  if (isLoading) return <div className="p-6">Loading project...</div>
  if (error || !project) return <div className="p-6">Error loading project</div>

  // Mock additional data
  const mockProject = {
    ...project,
    status: 'active',
    progress: 75,
    startDate: '2023-01-01',
    endDate: '2023-12-31',
    team: ['Alice', 'Bob', 'Charlie']
  }

  const tasks = project.tasks || []

  return (
    <div className="p-6">
      <div className="mb-6">
        <Link to="/projects" className="text-blue-500 hover:underline">&larr; Back to Projects</Link>
      </div>
      <h1 className="text-3xl font-bold mb-6">{mockProject.name}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Project Information</h2>
          <p className="mb-2"><strong>Description:</strong> {mockProject.description}</p>
          <p className="mb-2"><strong>Status:</strong> <span className="px-2 py-1 rounded text-sm bg-green-100 text-green-800">{mockProject.status}</span></p>
          <p className="mb-2"><strong>Progress:</strong> {mockProject.progress}%</p>
          <p className="mb-2"><strong>Start Date:</strong> {mockProject.startDate}</p>
          <p className="mb-2"><strong>End Date:</strong> {mockProject.endDate}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Team Members</h2>
          <ul className="space-y-2">
            {mockProject.team.map((member: string) => (
              <li key={member} className="flex items-center">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold mr-3">
                  {member[0]}
                </div>
                {member}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-4">Tasks</h2>
        <div className="space-y-4">
          {tasks.map(task => (
            <div key={task.id} className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="font-medium">{task.title}</h3>
                <p className="text-sm text-gray-600">Assigned to: {task.assignee}</p>
              </div>
              <span className={`px-2 py-1 rounded text-sm ${
                task.status === 'done' ? 'bg-green-100 text-green-800' :
                task.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {task.status}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex space-x-4">
        <Link
          to={`/kanban/${project.id}`}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          View Kanban Board
        </Link>
        <Link
          to={`/ktm/${project.id}`}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
        >
          View Key Task Matrix
        </Link>
        <Link
          to={`/sprints/${project.id}`}
          className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
        >
          Manage Sprints
        </Link>
        <Link
          to={`/metrics/${project.id}`}
          className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
        >
          View Metrics
        </Link>
      </div>
    </div>
  )
}

export default ProjectDetails