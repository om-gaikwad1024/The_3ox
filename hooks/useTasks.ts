'use client'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { Task, TaskColumn } from '../lib/types'

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    const { data } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setTasks(data)
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const createTask = async (title: string, description: string) => {
    const { data } = await supabase
      .from('tasks')
      .insert({ title, description: description || null, column: 'dump', status: 'active' })
      .select().single()
    if (data) setTasks(p => [data, ...p])
  }

  const updateTask = async (id: string, updates: Partial<Task>) => {
    const { data } = await supabase
      .from('tasks')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id).select().single()
    if (data) setTasks(p => p.map(t => t.id === id ? data : t))
  }

  const moveTask = async (id: string, column: TaskColumn, deadline?: string) => {
    const updates: Partial<Task> = { column, updated_at: new Date().toISOString() }
    if (deadline) updates.deadline = deadline
    if (column === 'dump') updates.deadline = null
    await supabase.from('tasks').update(updates).eq('id', id)
    setTasks(p => p.map(t => t.id === id ? { ...t, ...updates } : t))
  }

  const completeTask = async (id: string) => {
    await supabase.from('tasks').update({ status: 'completed', updated_at: new Date().toISOString() }).eq('id', id)
    setTasks(p => p.map(t => t.id === id ? { ...t, status: 'completed' } : t))
  }

  const softDelete = async (id: string) => {
    await supabase.from('tasks').update({ status: 'deleted', updated_at: new Date().toISOString() }).eq('id', id)
    setTasks(p => p.map(t => t.id === id ? { ...t, status: 'deleted' } : t))
  }

  const permanentDelete = async (id: string) => {
    await supabase.from('tasks').delete().eq('id', id)
    setTasks(p => p.filter(t => t.id !== id))
  }

  const restoreTask = async (id: string) => {
    await supabase.from('tasks').update({ status: 'active', column: 'dump', updated_at: new Date().toISOString() }).eq('id', id)
    setTasks(p => p.map(t => t.id === id ? { ...t, status: 'active', column: 'dump' } : t))
  }

  const active = tasks.filter(t => t.status === 'active')

  const dumpTasks = active.filter(t => t.column === 'dump')

  const priorityTasks = active
    .filter(t => t.column === 'priority')
    .sort((a, b) => {
      if (!a.deadline && !b.deadline) return 0
      if (!a.deadline) return 1
      if (!b.deadline) return -1
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    })

  return {
    tasks, dumpTasks, priorityTasks, loading,
    createTask, updateTask, moveTask,
    completeTask, softDelete, permanentDelete, restoreTask,
  }
}