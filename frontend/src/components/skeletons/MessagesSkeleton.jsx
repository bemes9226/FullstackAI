export function MessagesSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-3 px-3 py-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          // eslint-disable-next-line react/no-array-index-key
          key={i}
          className={`h-16 animate-pulse rounded-2xl ${
            i % 2 === 0 ? 'bg-zinc-200 dark:bg-zinc-800' : 'bg-zinc-100 dark:bg-zinc-900'
          }`}
        />
      ))}
    </div>
  )
}

