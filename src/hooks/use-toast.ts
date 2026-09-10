import * as React from "react"
import { toast as sonnerToast } from "sonner"

/**
 * Legacy shadcn `useToast` API kept for backwards compatibility, but backed by
 * sonner so every notification looks the same and is easy to dismiss.
 */

type ToastVariant = "default" | "destructive" | "success" | (string & {})

export interface ToastOptions {
  title?: React.ReactNode
  description?: React.ReactNode
  variant?: ToastVariant
  duration?: number
  action?: { label: string; onClick: () => void }
}

function toast({ title, description, variant, duration, action }: ToastOptions) {
  const message = (title ?? description ?? "") as string
  const opts = {
    description: title ? (description as string | undefined) : undefined,
    duration: duration ?? 2500,
    action,
    closeButton: true,
  }

  const id =
    variant === "destructive"
      ? sonnerToast.error(message, opts)
      : variant === "success"
        ? sonnerToast.success(message, opts)
        : sonnerToast(message, opts)

  return {
    id: String(id),
    dismiss: () => sonnerToast.dismiss(id),
    update: (next: ToastOptions) => {
      sonnerToast.dismiss(id)
      toast(next)
    },
  }
}

function useToast() {
  return {
    toasts: [] as unknown[],
    toast,
    dismiss: (toastId?: string) => sonnerToast.dismiss(toastId),
  }
}

export { useToast, toast }
