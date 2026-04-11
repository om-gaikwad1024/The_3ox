'use client'
import { useState, useEffect, useRef } from 'react'
import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { motion, AnimatePresence } from 'framer-motion'
import { formatDistanceToNow, isPast } from 'date-fns'
import { CheckCircle2, Trash2, Clock } from 'lucide-react'
import { Task } from '../lib/types'

const vibe = (pattern: number | number[]) => {
  if (typeof navigator !== 'undefined') navigator.vibrate?.(pattern)
}

interface Props {
  task: Task
  isTop3?: boolean
  isOverlay?: boolean
  onEdit: (t: Task) => void
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  onSwipeComplete?: (id: string) => void
}

const SWIPE_THRESHOLD = 110

export function TaskCard({ task, isTop3, isOverlay, onEdit, onComplete, onDelete, onSwipeComplete }: Props) {
  const [hovered, setHovered] = useState(false)
  const [, tick] = useState(0)
  const [swipeX, setSwipeX] = useState(0)
  const [isSwiping, setIsSwiping] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)
  const directionLocked = useRef<'swipe' | 'scroll' | null>(null)
  const vibedRef = useRef(false)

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

  function handleTouchStart(e: React.TouchEvent) {
    if (!onSwipeComplete || isDragging) return
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
    directionLocked.current = null
    vibedRef.current = false
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (!onSwipeComplete || isDragging || touchStartX.current === null || touchStartY.current === null) return

    const dx = e.touches[0].clientX - touchStartX.current
    const dy = e.touches[0].clientY - touchStartY.current

    if (!directionLocked.current) {
      if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return
      directionLocked.current = Math.abs(dx) > Math.abs(dy) && dx > 0 ? 'swipe' : 'scroll'
    }

    if (directionLocked.current !== 'swipe') return

    setIsSwiping(true)
    const clamped = Math.max(0, Math.min(dx, 200))
    setSwipeX(clamped)

    if (clamped >= SWIPE_THRESHOLD && !vibedRef.current) {
      vibe(12)
      vibedRef.current = true
    }
  }

  function handleTouchEnd() {
    if (!onSwipeComplete) return
    if (swipeX >= SWIPE_THRESHOLD) {
      vibe([10, 50, 20])
      onSwipeComplete(task.id)
    }
    setSwipeX(0)
    setIsSwiping(false)
    touchStartX.current = null
    touchStartY.current = null
    directionLocked.current = null
    vibedRef.current = false
  }

  const swipeProgress = Math.min(swipeX / SWIPE_THRESHOLD, 1)

  return (
    <div
      className="relative"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Green complete layer — sits behind, revealed as card slides right */}
      {onSwipeComplete && (
        <div
          className="absolute inset-0 flex items-center pl-4 gap-2.5"
          style={{
            background: 'rgb(34 197 94)',
            borderRadius: '1rem',
            opacity: swipeProgress,
          }}
        >
          <CheckCircle2 size={14} className="text-white shrink-0" />
          <span className="text-[11px] text-white font-semibold tracking-wide">complete</span>
        </div>
      )}

      <motion.div
        ref={setNodeRef}
        style={{
          transform: isSwiping
            ? `translateX(${swipeX}px)`
            : CSS.Translate.toString(transform),
          touchAction: 'none',
        }}
        initial={isOverlay ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
        animate={{ opacity: isDragging ? 0.25 : 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -6, scale: 0.97 }}
        transition={isSwiping ? { duration: 0 } : { duration: 0.18, ease: 'easeOut' }}
        className={`relative rounded-2xl p-3.5 select-none cursor-grab active:cursor-grabbing group ${
          isTop3 ? 'glass-priority' : 'glass-card'
        } ${isDragging ? 'z-50 shadow-2xl' : ''}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => !isDragging && !isSwiping && onEdit(task)}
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
                onClick={() => { vibe([10, 30, 15]); onComplete(task.id) }}
                className="w-6 h-6 rounded-lg flex items-center justify-center bg-white/[0.07] hover:bg-emerald-400/20 transition-colors"
                title="complete"
              >
                <CheckCircle2 size={11} className="text-white/35 hover:text-emerald-400 transition-colors" />
              </button>
              <button
                onClick={() => { vibe(25); onDelete(task.id) }}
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
    </div>
  )
}