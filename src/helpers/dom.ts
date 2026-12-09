import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** The site's name, used in page titles, the header and the footer */
export const ROOT_SITE_TITLE = 'Lemfamy Recipes'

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
