export function SidebarSkeleton() {
  return (
    <div className="space-y-2 px-2">
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          // eslint-disable-next-line react/no-array-index-key
          key={i}
          className="h-10 w-full animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800"
        />
      ))}
    </div>
  )
}

