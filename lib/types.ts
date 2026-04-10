export type TaskStatus = 'active' | 'completed' | 'deleted'
export type TaskColumn = 'dump' | 'priority'

export interface Task {
  id: string
  title: string
  description: string | null
  column: TaskColumn
  deadline: string | null
  status: TaskStatus
  created_at: string
  updated_at: string
}