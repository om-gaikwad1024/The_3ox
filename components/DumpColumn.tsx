'use client'
import { useDroppable } from '@dnd-kit/core'
import { AnimatePresence, motion } from 'framer-motion'
import { Inbox } from 'lucide-react'
import { Task } from '../lib/types'
import { TaskCard } from './TaskCard'

interface Props {
  tasks: Task[]
  onEdit: (t: Task) => void
  onComplete: (id: string) => void
  onDelete: (id: string) => void
}

export function DumpColumn({ tasks, onEdit, onComplete, onDelete }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: 'dump-drop' })

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden border-r border-white/[0.05]">
      <div className="px-3.5 pt-3 pb-2.5 flex items-center gap-2 shrink-0">
        <span className="text-[9px] uppercase tracking-[0.18em] text-white/22 font-medium">dump</span>
        {tasks.length > 0 && (
          <span className="text-[9px] text-white/18 bg-white/[0.05] px-1.5 py-0.5 rounded-full">
            {tasks.length}
          </span>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 overflow-y-auto scrollbar-none px-2.5 pb-24 transition-colors duration-300 ${
          isOver ? 'bg-white/[0.02]' : ''
        }`}
      >
        <AnimatePresence mode="popLayout">
          {tasks.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-52 gap-3 mt-8"
            >
              <div className="w-10 h-10 rounded-2xl glass flex items-center justify-center">
                <Inbox size={18} className="text-white/12" />
              </div>
              <p className="text-[11px] text-white/15 text-center leading-relaxed">
                your mind is clear<br />tap + to begin
              </p>
            </motion.div>
          ) : (
            <div className="flex flex-col gap-2">
              {tasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={onEdit}
                  onComplete={onComplete}
                  onDelete={onDelete}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}