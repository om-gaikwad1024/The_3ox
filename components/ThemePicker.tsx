'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ACCENT_COLORS, useTheme } from '../lib/theme'

export function ThemePicker() {
  const { accent, setAccent } = useTheme()
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-8 h-8 rounded-xl glass flex items-center justify-center"
        aria-label="Change theme color"
      >
        <div
          className="w-3.5 h-3.5 rounded-full transition-all duration-300"
          style={{ background: accent.value, boxShadow: `0 0 8px ${accent.value}55` }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: -4 }}
              transition={{ type: 'spring', damping: 22, stiffness: 450 }}
              className="absolute right-0 top-10 glass-modal rounded-2xl p-3.5 z-50 w-48"
            >
              <p className="text-[9px] text-white/25 mb-2.5 uppercase tracking-[0.15em] px-1">accent color</p>
              <div className="space-y-0.5">
                {ACCENT_COLORS.map(color => (
                  <button
                    key={color.name}
                    onClick={() => { setAccent(color); setOpen(false) }}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-all ${
                      accent.name === color.name ? 'bg-white/[0.09]' : 'hover:bg-white/[0.05]'
                    }`}
                  >
                    <div
                      className="w-4 h-4 rounded-full shrink-0 transition-all duration-200"
                      style={{
                        background: color.value,
                        outline: accent.name === color.name ? `2px solid ${color.value}` : '2px solid transparent',
                        outlineOffset: '2px',
                        boxShadow: accent.name === color.name ? `0 0 8px ${color.value}60` : 'none',
                      }}
                    />
                    <span className="text-[12px] text-white/55 capitalize flex-1 text-left">{color.name}</span>
                    {color.scribble && (
                      <span
                        className="font-cursive text-[13px]"
                        style={{
                          color: color.value,
                          opacity: 0.75,
                          display: 'inline-block',
                          transform: 'rotate(-4deg)',
                          fontFamily: 'var(--font-caveat)',
                        }}
                      >
                        {color.scribble}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}