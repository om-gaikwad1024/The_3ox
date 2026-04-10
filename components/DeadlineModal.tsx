'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Task } from '../lib/types'

const QUICK = [
  { label: '1 hour',    ms: 60 * 60_000 },
  { label: '3 hours',   ms: 3 * 60 * 60_000 },
  { label: 'tonight',   ms: null, fn: () => { const d = new Date(); d.setHours(22,0,0,0); return d } },
  { label: 'tomorrow',  ms: null, fn: () => { const d = new Date(); d.setDate(d.getDate()+1); d.setHours(9,0,0,0); return d } },
  { label: '3 days',    ms: 3 * 24 * 60 * 60_000 },
  { label: 'this week', ms: 7 * 24 * 60 * 60_000 },
]

interface Props {
  task: Task
  onConfirm: (deadline: string) => void
  onCancel: () => void
}

export function DeadlineModal({ task, onConfirm, onCancel }: Props) {
  const [custom, setCustom] = useState('')

  const pick = (opt: typeof QUICK[0]) => {
    const d = opt.fn ? opt.fn() : new Date(Date.now() + opt.ms!)
    onConfirm(d.toISOString())
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
        onClick={onCancel}
      />
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.96 }}
        transition={{ type: 'spring', damping: 26, stiffness: 380 }}
        className="relative w-full max-w-sm glass-modal rounded-3xl p-5 z-10"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-1">
          <p className="text-[12px] text-white/40 font-medium">when's this due?</p>
          <button
            onClick={onCancel}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white/25 hover:text-white/55 hover:bg-white/[0.06] transition-all"
          >
            <X size={14} />
          </button>
        </div>

        <p
          className="text-[11px] mb-4 truncate"
          style={{ color: 'rgba(var(--accent-rgb), 0.5)' }}
        >
          "{task.title}"
        </p>

        <div className="grid grid-cols-3 gap-1.5 mb-4">
          {QUICK.map(opt => (
            <button
              key={opt.label}
              onClick={() => pick(opt)}
              className="py-2.5 px-2 rounded-xl text-[11px] text-white/50 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.07] hover:border-[rgba(var(--accent-rgb),0.35)] transition-all"
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2 items-center">
          <input
            type="datetime-local"
            value={custom}
            onChange={e => setCustom(e.target.value)}
            className="input-field flex-1 text-[11px] py-2"
          />
          {custom && (
            <button
              onClick={() => onConfirm(new Date(custom).toISOString())}
              className="btn-accent px-4 py-2 text-[12px] whitespace-nowrap"
            >
              set
            </button>
          )}
        </div>

        <p className="text-[10px] text-white/18 text-center mt-3">
          drag back to dump to unset
        </p>
      </motion.div>
    </div>
  )
}