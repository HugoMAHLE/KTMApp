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
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import {
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface Task {
  id: string
  title: string
  description: string
  assignee: string
}

interface Column {
  id: string
  title: string
  tasks: Task[]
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
      className="bg-white p-4 rounded-lg shadow-md mb-4 cursor-move"
    >
      <h3 className="font-semibold">{task.title}</h3>
      <p className="text-sm text-gray-600">{task.description}</p>
      <p className="text-xs text-gray-500 mt-2">Assigned to: {task.assignee}</p>
    </div>
  )
}

const KanbanBoard = () => {
  const { projectId } = useParams<{ projectId: string }>()

  const [columns, setColumns] = useState<Column[]>([
    {
      id: 'todo',
      title: 'To Do',
      tasks: [
        { id: '1', title: 'Task 1', description: 'Description 1', assignee: 'Alice' },
        { id: '2', title: 'Task 2', description: 'Description 2', assignee: 'Bob' },
      ],
    },
    {
      id: 'in-progress',
      title: 'In Progress',
      tasks: [
        { id: '3', title: 'Task 3', description: 'Description 3', assignee: 'Charlie' },
      ],
    },
    {
      id: 'done',
      title: 'Done',
      tasks: [
        { id: '4', title: 'Task 4', description: 'Description 4', assignee: 'Alice' },
      ],
    },
  ])

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    // Find source and destination columns
    let sourceColumn: Column | undefined
    let destColumn: Column | undefined
    let sourceIndex = -1
    let destIndex = -1

    for (const column of columns) {
      const taskIndex = column.tasks.findIndex(task => task.id === activeId)
      if (taskIndex !== -1) {
        sourceColumn = column
        sourceIndex = taskIndex
        break
      }
    }

    if (!sourceColumn) return

    // Check if dropping on a column or task
    const destColumnIndex = columns.findIndex(col => col.id === overId)
    if (destColumnIndex !== -1) {
      destColumn = columns[destColumnIndex]
      destIndex = destColumn.tasks.length
    } else {
      // Dropping on a task
      for (const column of columns) {
        const taskIndex = column.tasks.findIndex(task => task.id === overId)
        if (taskIndex !== -1) {
          destColumn = column
          destIndex = taskIndex
          break
        }
      }
    }

    if (!destColumn) return

    if (sourceColumn.id === destColumn.id) {
      // Reorder within same column
      const newTasks = arrayMove(sourceColumn.tasks, sourceIndex, destIndex)
      setColumns(columns.map(col =>
        col.id === sourceColumn!.id ? { ...col, tasks: newTasks } : col
      ))
    } else {
      // Move between columns
      const task = sourceColumn.tasks[sourceIndex]
      const newSourceTasks = sourceColumn.tasks.filter((_, i) => i !== sourceIndex)
      const newDestTasks = [...destColumn.tasks]
      newDestTasks.splice(destIndex, 0, task)

      setColumns(columns.map(col => {
        if (col.id === sourceColumn!.id) return { ...col, tasks: newSourceTasks }
        if (col.id === destColumn!.id) return { ...col, tasks: newDestTasks }
        return col
      }))
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <Link to={`/projects/${projectId}`} className="text-blue-500 hover:underline">&larr; Back to Project</Link>
      </div>
      <h1 className="text-3xl font-bold mb-6">Kanban Board</h1>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <div className="flex space-x-6 overflow-x-auto">
          {columns.map(column => (
            <div key={column.id} className="flex-shrink-0 w-80">
              <h2 className="text-xl font-semibold mb-4">{column.title}</h2>
              <div
                className="bg-gray-100 p-4 rounded-lg min-h-96"
                data-dnd-kit-disabled={false}
              >
                <SortableContext
                  items={column.tasks.map(task => task.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {column.tasks.map(task => (
                    <SortableTask key={task.id} task={task} />
                  ))}
                </SortableContext>
              </div>
            </div>
          ))}
        </div>
      </DndContext>
    </div>
  )
}

export default KanbanBoard