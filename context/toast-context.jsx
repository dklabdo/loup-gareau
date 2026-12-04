"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

const ToastContext = createContext(null);

const ICONS = { success: CheckCircle2, error: AlertTriangle, info: Info };
const TONES = {
  success: "border-emerald-500/30 text-emerald-200",
  error: "border-red-500/40 text-red-200",
  info: "border-violet-500/30 text-violet-200",
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const toast = useCallback(
    (message, type = "success") => {
      const id = ++counter.current;
      setToasts((t) => [...t.slice(-1), { id, message, type }]);
      setTimeout(() => dismiss(id), 2800);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-[100] flex flex-col items-center gap-2 px-4 md:bottom-6"
      >
        {toasts.map((t) => {
          const Icon = ICONS[t.type] || Info;
          return (
            <div
              key={t.id}
              className={cn(
                "animate-toast-in pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border bg-zinc-900/95 px-4 py-3 text-sm shadow-2xl shadow-black/50 backdrop-blur",
                TONES[t.type]
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="flex-1 text-zinc-100">{t.message}</span>
              <button onClick={() => dismiss(t.id)} className="text-zinc-500 hover:text-zinc-200" aria-label="Fermer">
                <X className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast doit être utilisé dans ToastProvider");
  return ctx;
}
