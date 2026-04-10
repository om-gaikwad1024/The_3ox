'use client'
import { useState, useEffect } from 'react'
import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { motion, AnimatePresence } from 'framer-motion'
import { formatDistanceToNow, isPast } from 'date-fns'
import { CheckCircle2, Trash2, Clock } from 'lucide-react'
import { Task } from '../lib/types'

interface Props {
  task: Task
  isTop3?: boolean
  isOverlay?: boolean
  onEdit: (t: Task) => void
  onComplete: (id: string) => void
  onDelete: (id: string) => void
}

export function TaskCard({ task, isTop3, isOverlay, onEdit, onComplete, onDelete }: Props) {
  const [hovered, setHovered] = useState(false)
  const [, tick] = useState(0)

  useEffect(() => {
    if (!task.deadline) return
    const id = setInterval(() => tick(n => n + 1), 60_000)
    return () => clearInterval(id)
  }, [task.deadline])

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
    disabled: isOverlay,
  })

  const isOverdue = task.deadline ? isPast(new Date(task.deadline)) : false
  const timeLeft = task.deadline
    ? formatDistanceToNow(new Date(task.deadline), { addSuffix: true })
    : null

  return (
    <motion.div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      initial={isOverlay ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: isDragging ? 0.25 : 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.97 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className={`relative rounded-2xl p-3.5 select-none cursor-grab active:cursor-grabbing group ${
        isTop3 ? 'glass-priority' : 'glass-card'
      } ${isDragging ? 'z-50 shadow-2xl' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => !isDragging && onEdit(task)}
      {...attributes}
      {...listeners}
    >
      <div className="pointer-events-none">
        <p className="text-[13px] font-medium text-white/85 leading-snug pr-10">{task.title}</p>
        {task.description && (
          <p className="text-[11px] text-white/32 mt-1 leading-relaxed line-clamp-2">{task.description}</p>
        )}
        {timeLeft && (
          <div className="flex items-center gap-1 mt-2">
            {isOverdue ? (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[10px] font-medium tracking-tight"
                style={{ color: 'rgba(134,239,172,0.65)' }}
              >
                whenever you're ready ✦
              </motion.span>
            ) : (
              <>
                <Clock size={9} className="text-white/22" />
                <span className="text-[10px] text-white/28">{timeLeft}</span>
              </>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {hovered && !isDragging && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.1 }}
            className="absolute top-2.5 right-2.5 flex gap-1 pointer-events-auto"
            onClick={e => e.stopPropagation()}
          >
            <button
              onClick={() => onComplete(task.id)}
              className="w-6 h-6 rounded-lg flex items-center justify-center bg-white/[0.07] hover:bg-emerald-400/20 transition-colors"
              title="complete"
            >
              <CheckCircle2 size={11} className="text-white/35 hover:text-emerald-400 transition-colors" />
            </button>
            <button
              onClick={() => onDelete(task.id)}
              className="w-6 h-6 rounded-lg flex items-center justify-center bg-white/[0.07] hover:bg-rose-400/20 transition-colors"
              title="remove"
            >
              <Trash2 size={11} className="text-white/35 hover:text-rose-400 transition-colors" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {isTop3 && (
        <div
          className="absolute top-3.5 left-0 w-0.5 h-4 rounded-r-full"
          style={{ background: 'var(--accent)', opacity: 0.6 }}
        />
      )}
    </motion.div>
  )
}