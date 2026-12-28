import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

const ROOT_SITE_TITLE = 'Lemfamy Recipes'

/** Merges/joins class names */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Returns site title */
export function title(titleStr?: string | Array<string | undefined>) {
  if (!titleStr) return ROOT_SITE_TITLE

  if (typeof titleStr === 'string') {
    return [titleStr, ROOT_SITE_TITLE].join(' | ')
  }

  return [...titleStr.filter(Boolean), ROOT_SITE_TITLE].join(' | ')
}

/** Saves text to the user's device as a file with the given name */
export function downloadTextFile({
  filename,
  content,
  type = 'text/plain',
}: {
  filename: string
  content: string
  type?: string
}) {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }))
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  // Some browsers start the download after `click()` returns, so free the URL on the next tick
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
