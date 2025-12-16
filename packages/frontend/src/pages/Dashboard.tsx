import { useProjects } from '../hooks/useProjects';
import { useMetrics } from '../hooks/useMetrics';

const Dashboard = () => {
  const { data: projects = [], isLoading: projectsLoading } = useProjects();
  const { data: metrics, isLoading: metricsLoading } = useMetrics();

  const stats = {
    totalProjects: projects.length,
    activeTasks: metrics?.tasksByStatus.find(s => s.status === 'in_progress')?.count || 0,
    completedTasks: metrics?.tasksByStatus.find(s => s.status === 'done')?.count || 0,
    teamMembers: 12 // Mock for now
  };

  const recentActivities = [
    { id: 1, action: 'Task completed', project: 'Project A', time: '2 hours ago' },
    { id: 2, action: 'New task added', project: 'Project B', time: '4 hours ago' },
    { id: 3, action: 'Sprint started', project: 'Project C', time: '1 day ago' }
  ];

  if (projectsLoading || metricsLoading) return <div className="p-6">Loading dashboard...</div>;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-2">Total Projects</h2>
          <p className="text-3xl font-bold text-blue-600">{stats.totalProjects}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-2">Active Tasks</h2>
          <p className="text-3xl font-bold text-green-600">{stats.activeTasks}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-2">Completed Tasks</h2>
          <p className="text-3xl font-bold text-purple-600">{stats.completedTasks}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-2">Team Members</h2>
          <p className="text-3xl font-bold text-orange-600">{stats.teamMembers}</p>
        </div>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Recent Activities</h2>
        <ul className="space-y-2">
          {recentActivities.map(activity => (
            <li key={activity.id} className="flex justify-between items-center border-b pb-2">
              <div>
                <p className="font-medium">{activity.action}</p>
                <p className="text-sm text-gray-600">{activity.project}</p>
              </div>
              <span className="text-sm text-gray-500">{activity.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default Dashboard