import { useTheme } from "next-themes"
import { Toaster as Sonner, toast } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      dir="rtl"
      position="top-center"
      closeButton
      richColors
      expand
      duration={6000}
      visibleToasts={3}
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background/85 group-[.toaster]:backdrop-blur-xl group-[.toaster]:text-foreground group-[.toaster]:border group-[.toaster]:border-border/70 group-[.toaster]:shadow-2xl group-[.toaster]:rounded-2xl group-[.toaster]:gap-3 group-[.toaster]:p-4",
          title: "group-[.toast]:text-sm group-[.toast]:font-bold",
          description: "group-[.toast]:text-xs group-[.toast]:text-muted-foreground",
          closeButton:
            "group-[.toast]:right-auto group-[.toast]:left-2 group-[.toast]:top-2 group-[.toast]:bg-background group-[.toast]:border-border group-[.toast]:text-foreground group-[.toast]:opacity-100 group-[.toast]:hover:bg-muted group-[.toast]:h-6 group-[.toast]:w-6",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground group-[.toast]:rounded-lg",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground group-[.toast]:rounded-lg",
        },
      }}
      {...props}
    />
  )
}

export { Toaster, toast }
