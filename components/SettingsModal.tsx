'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, RotateCcw, Trash2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { Task } from '../lib/types'

type Tab = 'completed' | 'deleted'

interface Props {
  tasks: Task[]
  onClose: () => void
  onRestore: (id: string) => void
  onPermanentDelete: (id: string) => void
}

export function SettingsModal({ tasks, onClose, onRestore, onPermanentDelete }: Props) {
  const [tab, setTab] = useState<Tab>('completed')

  const completed = tasks.filter(t => t.status === 'completed')
  const deleted   = tasks.filter(t => t.status === 'deleted')
  const shown     = tab === 'completed' ? completed : deleted

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 pt-30">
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
        className="relative w-full max-w-sm glass-modal rounded-3xl p-5 z-10 flex flex-col"
        style={{ maxHeight: '75vh' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4 shrink-0">
          <p className="text-[12px] text-white/40 font-medium">archive</p>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white/25 hover:text-white/55 hover:bg-white/[0.06] transition-all"
          >
            <X size={14} />
          </button>
        </div>

        <div className="flex gap-1 p-1 rounded-xl mb-4 shrink-0" style={{ background: 'rgba(255,255,255,0.04)' }}>
          {(['completed', 'deleted'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-1.5 rounded-lg text-[11px] font-medium transition-all ${
                tab === t ? 'bg-white/[0.09] text-white/70' : 'text-white/25'
              }`}
            >
              {t} ({(t === 'completed' ? completed : deleted).length})
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-none space-y-2 min-h-0">
          <AnimatePresence mode="popLayout">
            {shown.length === 0 ? (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-center text-[11px] text-white/18 py-10"
              >
                nothing here yet
              </motion.p>
            ) : shown.map(task => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                className="glass-card rounded-2xl p-3 flex items-start gap-3"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] text-white/55 font-medium truncate">{task.title}</p>
                  <p className="text-[10px] text-white/22 mt-0.5">
                    {formatDistanceToNow(new Date(task.updated_at), { addSuffix: true })}
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => onRestore(task.id)}
                    title="restore"
                    className="w-6 h-6 rounded-lg glass flex items-center justify-center hover:bg-white/[0.1] transition-colors"
                  >
                    <RotateCcw size={10} className="text-white/35" />
                  </button>
                  <button
                    onClick={() => onPermanentDelete(task.id)}
                    title="delete forever"
                    className="w-6 h-6 rounded-lg glass flex items-center justify-center hover:bg-rose-500/20 transition-colors"
                  >
                    <Trash2 size={10} className="text-rose-400/50" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}