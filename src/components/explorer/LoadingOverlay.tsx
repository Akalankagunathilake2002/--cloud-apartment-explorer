import { AnimatePresence, motion } from 'framer-motion'
import { useProgress } from '@react-three/drei'

export function LoadingOverlay() {
  const { progress, active } = useProgress()

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#0b0c10]"
        >
          <div className="flex w-56 flex-col items-center gap-3 text-white">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-teal-300" />
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full bg-teal-300 transition-all duration-150" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-xs tracking-wide text-white/60">Loading residence… {Math.round(progress)}%</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
