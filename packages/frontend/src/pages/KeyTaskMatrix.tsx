import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface Task {
  id: string
  title: string
  priority: 'high' | 'medium' | 'low'
  quadrant: string // e.g., 'urgent-important', 'not-urgent-important', etc.
}

function SortableTask({ task }: { task: Task }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`p-2 mb-2 bg-white rounded shadow cursor-move ${
        task.priority === 'high' ? 'border-l-4 border-red-500' :
        task.priority === 'medium' ? 'border-l-4 border-yellow-500' :
        'border-l-4 border-green-500'
      }`}
    >
      <h4 className="font-semibold text-sm">{task.title}</h4>
      <p className="text-xs text-gray-600">Priority: {task.priority}</p>
    </div>
  )
}

const KeyTaskMatrix = () => {
  const { projectId } = useParams<{ projectId: string }>()
  const [view, setView] = useState<'weekly' | 'daily' | 'annual'>('weekly')

  const quadrants = [
    { id: 'urgent-important', title: 'Urgent & Important' },
    { id: 'not-urgent-important', title: 'Not Urgent & Important' },
    { id: 'urgent-not-important', title: 'Urgent & Not Important' },
    { id: 'not-urgent-not-important', title: 'Not Urgent & Not Important' },
  ]

  const [tasks, setTasks] = useState<Record<string, Task[]>>({
    'urgent-important': [
      { id: '1', title: 'Critical Bug Fix', priority: 'high', quadrant: 'urgent-important' },
    ],
    'not-urgent-important': [
      { id: '2', title: 'Feature Development', priority: 'medium', quadrant: 'not-urgent-important' },
    ],
    'urgent-not-important': [
      { id: '3', title: 'Email Responses', priority: 'low', quadrant: 'urgent-not-important' },
    ],
    'not-urgent-not-important': [
      { id: '4', title: 'Documentation Update', priority: 'low', quadrant: 'not-urgent-not-important' },
    ],
  })

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    // Find source quadrant
    let sourceQuadrant = ''
    let sourceIndex = -1
    for (const [quadrant, taskList] of Object.entries(tasks)) {
      const index = taskList.findIndex(task => task.id === activeId)
      if (index !== -1) {
        sourceQuadrant = quadrant
        sourceIndex = index
        break
      }
    }

    if (!sourceQuadrant) return

    // Check if dropping on a quadrant
    const destQuadrant = quadrants.find(q => q.id === overId)?.id
    if (destQuadrant) {
      if (sourceQuadrant === destQuadrant) return // No change

      const task = tasks[sourceQuadrant][sourceIndex]
      const newSourceTasks = tasks[sourceQuadrant].filter((_, i) => i !== sourceIndex)
      const newDestTasks = [...tasks[destQuadrant], { ...task, quadrant: destQuadrant }]

      setTasks({
        ...tasks,
        [sourceQuadrant]: newSourceTasks,
        [destQuadrant]: newDestTasks,
      })
    } else {
      // Dropping on a task
      let destQuadrant = ''
      let destIndex = -1
      for (const [quadrant, taskList] of Object.entries(tasks)) {
        const index = taskList.findIndex(task => task.id === overId)
        if (index !== -1) {
          destQuadrant = quadrant
          destIndex = index
          break
        }
      }

      if (!destQuadrant || sourceQuadrant === destQuadrant) return

      const task = tasks[sourceQuadrant][sourceIndex]
      const newSourceTasks = tasks[sourceQuadrant].filter((_, i) => i !== sourceIndex)
      const newDestTasks = [...tasks[destQuadrant]]
      newDestTasks.splice(destIndex, 0, { ...task, quadrant: destQuadrant })

      setTasks({
        ...tasks,
        [sourceQuadrant]: newSourceTasks,
        [destQuadrant]: newDestTasks,
      })
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <Link to={`/projects/${projectId}`} className="text-blue-500 hover:underline">&larr; Back to Project</Link>
      </div>
      <h1 className="text-3xl font-bold mb-6">Key Task Matrix</h1>
      <div className="mb-6">
        <div className="flex space-x-4">
          <button
            onClick={() => setView('weekly')}
            className={`px-4 py-2 rounded ${view === 'weekly' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          >
            Weekly
          </button>
          <button
            onClick={() => setView('daily')}
            className={`px-4 py-2 rounded ${view === 'daily' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          >
            Daily
          </button>
          <button
            onClick={() => setView('annual')}
            className={`px-4 py-2 rounded ${view === 'annual' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          >
            Annual
          </button>
        </div>
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-2 gap-6">
          {quadrants.map(quadrant => (
            <div
              key={quadrant.id}
              className="bg-gray-100 p-4 rounded-lg min-h-64"
            >
              <h2 className="text-lg font-semibold mb-4">{quadrant.title}</h2>
              <div>
                {tasks[quadrant.id].map(task => (
                  <SortableTask key={task.id} task={task} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </DndContext>
    </div>
  )
}

export default KeyTaskMatrix