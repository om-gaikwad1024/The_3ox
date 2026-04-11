'use client'
import { useDroppable } from '@dnd-kit/core'
import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { Task } from '../lib/types'
import { TaskCard } from './TaskCard'

interface Props {
  tasks: Task[]
  dragActive: boolean
  onEdit: (t: Task) => void
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  onSwipeComplete: (id: string) => void
}

export function PriorityColumn({ tasks, dragActive, onEdit, onComplete, onDelete, onSwipeComplete }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: 'priority-drop' })
  const top3 = tasks.slice(0, 3)
  const rest  = tasks.slice(3)

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
      <div className="px-3.5 pt-3 pb-2.5 flex items-center gap-2 shrink-0">
        <span className="text-[9px] uppercase tracking-[0.18em] text-white/22 font-medium">focus</span>
        {tasks.length > 0 && (
          <span className="text-[9px] text-white/18 bg-white/[0.05] px-1.5 py-0.5 rounded-full">
            {tasks.length}
          </span>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 overflow-y-auto scrollbar-none px-2.5 pb-24 transition-colors duration-300 ${
          isOver ? 'bg-[rgba(var(--accent-rgb),0.03)]' : ''
        }`}
      >
        {tasks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center h-52 gap-3 mt-8"
          >
            <div
              className="w-24 h-24 rounded-3xl flex items-center justify-center"
              style={{
                border: '1.5px dashed rgba(var(--accent-rgb), 0.18)',
                background: 'rgba(var(--accent-rgb), 0.03)',
              }}
            >
              <Sparkles size={20} style={{ color: 'rgba(var(--accent-rgb), 0.25)' }} />
            </div>
            <p className="text-[11px] text-center leading-relaxed" style={{ color: 'rgba(var(--accent-rgb), 0.3)' }}>
              drag what matters<br />here to prioritise
            </p>
          </motion.div>
        ) : (
          <>
            {top3.length > 0 && (
              <div className="mb-2">
                <div className="flex items-center gap-1.5 mb-2 px-0.5">
                  <Sparkles size={8} style={{ color: 'rgba(var(--accent-rgb), 0.55)' }} />
                  <span
                    className="text-[9px] uppercase tracking-[0.15em]"
                    style={{ color: 'rgba(var(--accent-rgb), 0.45)' }}
                  >
                    now
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <AnimatePresence mode="popLayout">
                    {top3.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        isTop3
                        dragActive={dragActive}
                        onEdit={onEdit}
                        onComplete={onComplete}
                        onDelete={onDelete}
                        onSwipeComplete={onSwipeComplete}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {rest.length > 0 && (
              <>
                <div className="border-t border-white/[0.05] my-3" />
                <div className="flex flex-col gap-2">
                  <AnimatePresence mode="popLayout">
                    {rest.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        dragActive={dragActive}
                        onEdit={onEdit}
                        onComplete={onComplete}
                        onDelete={onDelete}
                        onSwipeComplete={onSwipeComplete}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}