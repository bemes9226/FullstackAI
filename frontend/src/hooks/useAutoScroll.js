import React from 'react'

export function useAutoScroll(deps, { enabled = true } = {}) {
  const ref = React.useRef(null)
  const [isPinnedToBottom, setIsPinnedToBottom] = React.useState(true)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const onScroll = () => {
      const threshold = 80
      const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < threshold
      setIsPinnedToBottom(atBottom)
    }
    onScroll()
    el.addEventListener('scroll', onScroll)
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  React.useEffect(() => {
    if (!enabled) return
    const el = ref.current
    if (!el) return
    if (isPinnedToBottom) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...(deps || []), enabled, isPinnedToBottom])

  return { scrollRef: ref, isPinnedToBottom }
}

