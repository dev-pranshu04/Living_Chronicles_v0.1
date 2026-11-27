import { useEffect, useRef, useState } from 'react'

// Types out an HTML string char-by-char, preserving inline tags as atomic
// chunks so markup like <span class="birth-highlight"> isn't split mid-tag.
export function useTypewriter(html, speed = 15, startKey = null) {
  const [rendered, setRendered] = useState('')
  const [done, setDone] = useState(false)
  const timeoutRef = useRef(null)

  useEffect(() => {
    setRendered('')
    setDone(false)
    clearTimeout(timeoutRef.current)
    if (!html) return

    const tokens = []
    let i = 0
    while (i < html.length) {
      if (html[i] === '<') {
        const endTag = html.indexOf('</', i)
        if (endTag !== -1) {
          const endClose = html.indexOf('>', endTag)
          tokens.push(html.slice(i, endClose + 1))
          i = endClose + 1
        } else {
          const close = html.indexOf('>', i)
          tokens.push(html.slice(i, close + 1))
          i = close + 1
        }
      } else {
        tokens.push(html[i])
        i++
      }
    }

    let idx = 0
    let out = ''
    function step() {
      if (idx >= tokens.length) {
        setDone(true)
        return
      }
      const t = tokens[idx]
      out += t
      setRendered(out)
      idx++
      timeoutRef.current = setTimeout(step, t.startsWith('<') ? 0 : speed)
    }
    step()

    return () => clearTimeout(timeoutRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [html, speed, startKey])

  return { rendered, done }
}
