import { AnimatePresence, motion } from 'framer-motion'
import { dismissToast, useToasts } from '../../lib/toast'
import { Icon } from './Icon'

export function Toasts() {
  const toasts = useToasts()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[90] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:items-end sm:px-0">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.button
            key={toast.id}
            layout
            type="button"
            initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 8, scale: 0.98, filter: 'blur(6px)' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => dismissToast(toast.id)}
            className="glass pointer-events-auto flex max-w-[92vw] items-center gap-3 rounded-full py-2.5 pl-4 pr-5 text-left"
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/15 text-accent">
              <Icon name="check" size={13} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-medium text-ink">{toast.message}</span>
              {toast.detail ? (
                <span className="block truncate text-[11.5px] text-white/45">{toast.detail}</span>
              ) : null}
            </span>
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  )
}
