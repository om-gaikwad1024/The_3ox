'use client'
import { useState, useEffect, useRef } from 'react'
import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { motion, AnimatePresence } from 'framer-motion'
import { formatDistanceToNow, isPast } from 'date-fns'
import { CheckCircle2, Trash2, Clock, Check } from 'lucide-react'
import { Task } from '../lib/types'

interface Props {
  task: Task
  isTop3?: boolean
  isOverlay?: boolean
  dragActive?: boolean
  onEdit: (t: Task) => void
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  onSwipeComplete?: (id: string) => void
}

const SWIPE_THRESHOLD = 108

export function TaskCard({
  task, isTop3, isOverlay, dragActive,
  onEdit, onComplete, onDelete, onSwipeComplete,
}: Props) {
  const [hovered, setHovered] = useState(false)
  const [, tick] = useState(0)
  const [swipeX, setSwipeX] = useState(0)
  const [isSwiping, setIsSwiping] = useState(false)
  const [flyingOut, setFlyingOut] = useState(false)

  const touchStartX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)
  const dirLocked = useRef<'swipe' | 'scroll' | 'none'>('none')
  const vibed = useRef(false)
  const swipeXRef = useRef(0)

  useEffect(() => {
    if (!task.deadline) return
    const id = setInterval(() => tick(n => n + 1), 60_000)
    return () => clearInterval(id)
  }, [task.deadline])

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
    disabled: isOverlay || isSwiping,
  })

  const isOverdue = task.deadline ? isPast(new Date(task.deadline)) : false
  const timeLeft = task.deadline
    ? formatDistanceToNow(new Date(task.deadline), { addSuffix: true })
    : null

  const swipeProgress = Math.min(swipeX / SWIPE_THRESHOLD, 1)

  // ── Capture-phase handlers on the outer wrapper.
  // By using capture phase we intercept the event BEFORE DnD listeners fire,
  // then stopPropagation() as soon as we confirm a horizontal swipe.
  const handleTouchStartCapture = (e: React.TouchEvent) => {
    if (!onSwipeComplete || flyingOut) return
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
    dirLocked.current = 'none'
    vibed.current = false
  }

  const handleTouchMoveCapture = (e: React.TouchEvent) => {
    if (
      !onSwipeComplete || flyingOut ||
      touchStartX.current === null || touchStartY.current === null
    ) return

    const dx = e.touches[0].clientX - touchStartX.current
    const dy = e.touches[0].clientY - touchStartY.current

    if (dirLocked.current === 'none') {
      if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return
      dirLocked.current = (Math.abs(dx) > Math.abs(dy) && dx > 0) ? 'swipe' : 'scroll'
    }

    if (dirLocked.current !== 'swipe') return

    // Stop DnD from ever seeing this touch event
    e.stopPropagation()
    e.preventDefault()

    setIsSwiping(true)
    const clamped = Math.max(0, Math.min(dx, 260))
    swipeXRef.current = clamped
    setSwipeX(clamped)

    if (clamped >= SWIPE_THRESHOLD && !vibed.current) {
      vibed.current = true
    } else if (clamped < SWIPE_THRESHOLD) {
      vibed.current = false
    }
  }

  const handleTouchEndCapture = () => {
    if (!onSwipeComplete) return

    if (dirLocked.current === 'swipe' && swipeXRef.current >= SWIPE_THRESHOLD && !flyingOut) {
      setFlyingOut(true)
      setTimeout(() => onSwipeComplete(task.id), 310)
    } else if (!flyingOut) {
      setSwipeX(0)
      swipeXRef.current = 0
    }

    setIsSwiping(false)
    touchStartX.current = null
    touchStartY.current = null
    dirLocked.current = 'none'
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.18 } }}
      transition={{ duration: 0.2 }}
      className="relative overflow-hidden rounded-2xl"
      style={{ touchAction: isSwiping ? 'none' : 'pan-y' }}
      onTouchStartCapture={handleTouchStartCapture}
      onTouchMoveCapture={handleTouchMoveCapture}
      onTouchEndCapture={handleTouchEndCapture}
    >
      {onSwipeComplete && swipeX > 0 && (
        <div
          className="absolute inset-0 flex items-center px-5"
          style={{ background: '#16a34a' }}
        >
          <div
            className="flex items-center gap-3"
            style={{
              opacity: swipeProgress,
              transform: `scale(${0.5 + swipeProgress * 0.5})`,
              transition: isSwiping ? 'none' : 'opacity 0.15s, transform 0.15s',
            }}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
              style={{
                background: 'rgba(255,255,255,0.28)',
                boxShadow: '0 0 0 1.5px rgba(255,255,255,0.18)',
              }}
            >
              <Check size={15} className="text-white" strokeWidth={3} />
            </div>
            <span
              className="text-[13px] font-semibold text-white tracking-wide whitespace-nowrap"
              style={{
                opacity: swipeProgress > 0.55
                  ? Math.min((swipeProgress - 0.55) / 0.25, 1)
                  : 0,
                transition: isSwiping ? 'none' : 'opacity 0.12s',
              }}
            >
              Complete
            </span>
          </div>
        </div>
      )}

      <motion.div
        animate={flyingOut ? { x: '115%' } : { x: swipeX }}
        transition={
          flyingOut
            ? { duration: 0.3, ease: [0.32, 0.72, 0, 1] }
            : isSwiping
            ? { duration: 0 }
            : { type: 'spring', stiffness: 400, damping: 34 }
        }
        style={{ willChange: 'transform' }}
      >
        <motion.div
          ref={setNodeRef}
          style={{ transform: CSS.Translate.toString(transform) }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
          className={`relative rounded-2xl p-3.5 select-none cursor-grab active:cursor-grabbing group ${
            isTop3 ? 'glass-priority' : 'glass-card'
          } ${isDragging ? 'z-50 shadow-2xl' : ''}`}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onClick={() => {
            if (!isDragging && !isSwiping && swipeX === 0 && !flyingOut) onEdit(task)
          }}
          {...attributes}
          {...listeners}
        >
          <div className="pointer-events-none">
            <p className="text-[13px] font-medium text-white/85 leading-snug pr-10">
              {task.title}
            </p>
            {task.description && (
              <p className="text-[11px] text-white/32 mt-1 leading-relaxed line-clamp-2">
                {task.description}
              </p>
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
      </motion.div>
    </motion.div>
  )
}