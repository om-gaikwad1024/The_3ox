'use client'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { Task } from '../lib/types'

interface Props {
  task?: Task
  onSave: (title: string, description: string) => Promise<void>
  onClose: () => void
}

export function AddTaskModal({ task, onSave, onClose }: Props) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [desc,  setDesc]  = useState(task?.description ?? '')
  const [saving, setSaving] = useState(false)
  const ref = useRef<HTMLInputElement>(null)

  useEffect(() => { ref.current?.focus() }, [])

  const handleSave = async () => {
    if (!title.trim() || saving) return
    setSaving(true)
    await onSave(title.trim(), desc.trim())
    setSaving(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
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