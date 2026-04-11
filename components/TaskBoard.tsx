'use client'
import { useState } from 'react'
import {
    DndContext, DragEndEvent, DragOverlay, DragStartEvent,
    PointerSensor, TouchSensor, useSensor, useSensors,
} from '@dnd-kit/core'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Settings } from 'lucide-react'
import { Task } from '../lib/types'
import { useTasks } from '../hooks/useTasks'
import { DumpColumn } from './DumpColumn'
import { PriorityColumn } from './PriorityColumn'
import { TaskCard } from './TaskCard'
import { AddTaskModal } from './AddTaskModal'
import { DeadlineModal } from './DeadlineModal'
import { SettingsModal } from './SettingsModal'
import { ThemePicker } from './ThemePicker'

const vibe = (pattern: number | number[]) => {
    if (typeof navigator !== 'undefined') navigator.vibrate?.(pattern)
}

export function TaskBoard() {
    const {
        tasks, dumpTasks, priorityTasks, loading,
        createTask, updateTask, moveTask,
        completeTask, softDelete, permanentDelete, restoreTask,
    } = useTasks()

    const [dragging, setDragging] = useState<Task | null>(null)
    // pendingMove holds the task that was just dropped onto priority and needs a deadline
    const [pendingMove, setPendingMove] = useState<Task | null>(null)
    const [addOpen, setAddOpen] = useState(false)
    const [editTask, setEditTask] = useState<Task | null>(null)
    const [settingsOpen, setSettingsOpen] = useState(false)

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(TouchSensor, { activationConstraint: { delay: 400, tolerance: 8 } }),
    )

    const onDragStart = (e: DragStartEvent) => {
        vibe(10)
        setDragging(e.active.data.current?.task ?? null)
    }

    const onDragEnd = (e: DragEndEvent) => {
        setDragging(null)
        const { active, over } = e
        if (!over) return
        const task: Task = active.data.current?.task
        if (!task) return

        if (over.id === 'priority-drop' && task.column === 'dump') {
            vibe([12, 20, 15])
            // Move instantly (optimistic) so the card lands in priority right away.
            // The deadline modal then just attaches a deadline to the already-moved card.
            moveTask(task.id, 'priority')
            setPendingMove(task)
        }

        if (over.id === 'dump-drop' && task.column === 'priority') {
            vibe([12, 20, 15])
            // Also instant — card moves to dump immediately
            moveTask(task.id, 'dump')
        }
    }

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center">
                <motion.div
                    animate={{ opacity: [0.3, 0.7, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-[12px] text-white/25"
                >
                    loading...
                </motion.div>
            </div>
        )
    }

    return (
        <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
            <div className="flex flex-col h-screen max-h-screen overflow-hidden">

                {/* Header */}
                <header className="flex items-center justify-between px-4 py-3 glass border-b border-white/[0.055] shrink-0">
                    <div>
                        <h1 className="text-[15px] font-semibold tracking-tight text-white/80">The 3ox</h1>
                        <p className="text-[9px] text-white/22 tracking-wide mt-0.5">One thing at a time.</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <ThemePicker />
                        <button
                            onClick={() => setSettingsOpen(true)}
                            className="w-8 h-8 rounded-xl glass flex items-center justify-center text-white/30 hover:text-white/60 transition-colors"
                            aria-label="Archive"
                        >
                            <Settings size={13} />
                        </button>
                    </div>
                </header>

                {/* Columns */}
                <div className="flex flex-1 overflow-hidden">
                    <DumpColumn
                        tasks={dumpTasks}
                        onEdit={setEditTask}
                        onComplete={completeTask}
                        onDelete={softDelete}
                    />
                    <PriorityColumn
                        tasks={priorityTasks}
                        dragActive={!!dragging}
                        onEdit={setEditTask}
                        onComplete={completeTask}
                        onDelete={softDelete}
                        onSwipeComplete={completeTask}
                    />
                </div>
            </div>

            {/* FAB */}
            <motion.button
                whileTap={{ scale: 0.91 }}
                whileHover={{ scale: 1.05 }}
                onClick={() => setAddOpen(true)}
                className="fixed bottom-6 right-5 w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl z-40"
                style={{
                    background: 'var(--accent)',
                    boxShadow: '0 8px 32px rgba(var(--accent-rgb), 0.35)',
                }}
                aria-label="Add task"
            >
                <Plus size={20} strokeWidth={2.5} className="text-black/70" />
            </motion.button>

            {/* Drag overlay */}
            <DragOverlay dropAnimation={{ duration: 180, easing: 'ease' }}>
                {dragging && (
                    <div className="rotate-1 scale-105 opacity-90">
                        <TaskCard
                            task={dragging}
                            isOverlay
                            onEdit={() => { }}
                            onComplete={() => { }}
                            onDelete={() => { }}
                        />
                    </div>
                )}
            </DragOverlay>

            {/* Modals */}
            <AnimatePresence>
                {addOpen && (
                    <AddTaskModal
                        key="add"
                        onSave={async (t, d) => { await createTask(t, d); setAddOpen(false) }}
                        onClose={() => setAddOpen(false)}
                    />
                )}
                {editTask && (
                    <AddTaskModal
                        key="edit"
                        task={editTask}
                        onSave={async (t, d) => {
                            await updateTask(editTask.id, { title: t, description: d || null })
                            setEditTask(null)
                        }}
                        onDeadlineAdjust={
                            editTask.column === 'priority' && editTask.deadline
                                ? async (dl) => { await updateTask(editTask.id, { deadline: dl }); setEditTask(null) }
                                : undefined
                        }
                        onClose={() => setEditTask(null)}
                    />
                )}
                {pendingMove && (
                    <DeadlineModal
                        key="deadline"
                        task={pendingMove}
                        onConfirm={async dl => {
                            // Card is already in priority — just attach the deadline
                            await updateTask(pendingMove.id, { deadline: dl })
                            setPendingMove(null)
                        }}
                        onCancel={() => {
                            // User bailed — move the already-landed card back to dump
                            moveTask(pendingMove.id, 'dump')
                            setPendingMove(null)
                        }}
                    />
                )}
                {settingsOpen && (
                    <SettingsModal
                        key="settings"
                        tasks={tasks}
                        onClose={() => setSettingsOpen(false)}
                        onRestore={restoreTask}
                        onPermanentDelete={permanentDelete}
                    />
                )}
            </AnimatePresence>
        </DndContext>
    )
}