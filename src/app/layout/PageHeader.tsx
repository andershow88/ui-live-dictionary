import { cn } from '@/lib/utils'

/** Page heading in the MyUsage style: title + muted description, optional actions on the right. */
export function PageHeader({
  title,
  description,
  icon,
  actions,
  className,
  children,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  icon?: React.ReactNode
  actions?: React.ReactNode
  className?: string
  children?: React.ReactNode
}) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-x-6 gap-y-3', className)}>
      <div className="min-w-0">
        <h1 className="flex items-center gap-2.5 text-[20px] leading-tight font-semibold tracking-tight">
          {icon ? <span className="text-muted-foreground [&_svg]:size-5">{icon}</span> : null}
          {title}
        </h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-pretty text-muted-foreground">{description}</p> : null}
        {children}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function Page({ className, wide, ...props }: React.ComponentProps<'div'> & { wide?: boolean }) {
  return <div className={cn('mx-auto w-full px-(--page-padding) py-6', wide ? 'max-w-[1500px]' : 'max-w-[1100px]', className)} {...props} />
}
