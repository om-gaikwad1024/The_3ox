'use client'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { Task } from '../lib/types'

interface Props {
  task?: Task
  onSave: (title: string, description: string) => Promise<void>
  onDeadlineAdjust?: (newDeadline: string) => Promise<void>
  onClose: () => void
}

const TIME_BUMPS = [
  { label: '+1h',  ms: 60 * 60_000 },
  { label: '+5h',  ms: 5 * 60 * 60_000 },
  { label: '+1d',  ms: 24 * 60 * 60_000 },
  { label: '+3d',  ms: 3 * 24 * 60 * 60_000 },
  { label: '+1w',  ms: 7 * 24 * 60 * 60_000 },
]

export function AddTaskModal({ task, onSave, onDeadlineAdjust, onClose }: Props) {
  const [title,  setTitle]  = useState(task?.title ?? '')
  const [desc,   setDesc]   = useState(task?.description ?? '')
  const [saving, setSaving] = useState(false)
  const ref = useRef<HTMLInputElement>(null)

  useEffect(() => { ref.current?.focus() }, [])

  const handleSave = async () => {
    if (!title.trim() || saving) return
    setSaving(true)
    await onSave(title.trim(), desc.trim())
    setSaving(false)
  }

  const bumpDeadline = async (ms: number) => {
    if (!task?.deadline || !onDeadlineAdjust) return
    const newDl = new Date(new Date(task.deadline).getTime() + ms)
    await onDeadlineAdjust(newDl.toISOString())
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 pt-20">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.96 }}
        transition={{ type: 'spring', damping: 26, stiffness: 380 }}
        className="relative w-full max-w-sm glass-modal rounded-3xl p-5 z-10"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <p className="text-[12px] text-white/40 font-medium">{task ? 'edit task' : 'new task'}</p>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white/25 hover:text-white/55 hover:bg-white/[0.06] transition-all"
          >
            <X size={14} />
          </button>
        </div>

        <div className="space-y-3 mb-4">
          <input
            ref={ref}
            value={title}
            onChange={e => setTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSave()}
            placeholder="what needs doing?"
            className="input-field"
          />
          <textarea
            value={desc}
            onChange={e => setDesc(e.target.value)}
            placeholder="any details? (optional)"
            rows={3}
            className="input-field resize-none"
          />
        </div>

        {/* Deadline bump — only for focus tasks with a deadline */}
        {onDeadlineAdjust && task?.deadline && (
          <div className="mb-4">
            <p className="text-[9px] text-white/22 uppercase tracking-[0.15em] mb-2">extend deadline</p>
            <div className="flex gap-1.5">
              {TIME_BUMPS.map(b => (
                <button
                  key={b.label}
                  onClick={() => bumpDeadline(b.ms)}
                  className="flex-1 py-1.5 rounded-xl text-[11px] text-white/45 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.07] hover:border-[rgba(var(--accent-rgb),0.3)] transition-all"
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-[12px] text-white/35 hover:text-white/55 hover:bg-white/[0.05] transition-all">
            cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!title.trim() || saving}
            className="flex-1 btn-accent"
          >
            {saving ? '...' : task ? 'save' : 'add to dump'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}