"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LoginForm } from "@/components/auth/LoginForm";

export function LoginModal({
  open,
  onClose,
  onSuccess,
  reason = "Sign in to place your order",
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  reason?: string;
}) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={reason}
        >
          <motion.div
            initial={{ opacity: 0, y: 32, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[24px] bg-white p-6 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--pop)] px-3 py-1 text-[10px] font-extrabold tracking-[0.18em] text-[var(--pop-ink)] uppercase">
                {reason}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close login popup"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-sm font-bold text-[var(--ink)] transition hover:bg-black/10"
              >
                ✕
              </button>
            </div>
            <LoginForm modal onSuccess={onSuccess} />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
