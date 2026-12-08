import { useEffect } from 'react'

const DESCRIPTION =
  'A catalogue of portable motion artifacts with live previews and one-click recreation prompts.'

function setMeta(selector: string, attribute: string, value: string) {
  const node = document.head.querySelector(selector)
  if (!node) return
  const previous = node.getAttribute(attribute) ?? ''
  node.setAttribute(attribute, value)
  return () => node.setAttribute(attribute, previous)
}

/** Set the document title and social description; restore both on leave. */
export function useDocumentTitle(title: string, description = DESCRIPTION) {
  useEffect(() => {
    const previousTitle = document.title
    document.title = title
    const restore = [
      setMeta('meta[name="description"]', 'content', description),
      setMeta('meta[property="og:title"]', 'content', title),
      setMeta('meta[property="og:description"]', 'content', description),
      setMeta('meta[name="twitter:title"]', 'content', title),
      setMeta('meta[name="twitter:description"]', 'content', description),
    ]
    return () => {
      document.title = previousTitle
      for (const undo of restore) undo?.()
    }
  }, [title, description])
}
