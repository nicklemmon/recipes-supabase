import { Menu } from '@base-ui/react/menu'
import { ChevronDown, FileText, Printer } from 'lucide-react'
import { downloadTextFile } from '../helpers/dom'
import { Button } from './button'
import { Inline } from './inline'

const MENU_ITEM_CLASSES =
  'grid cursor-pointer grid-cols-[1rem_1fr] items-center gap-2 px-3 py-1.5 text-sm text-slate-700 dark:text-zinc-50 outline-hidden select-none data-highlighted:bg-indigo-50 dark:data-highlighted:bg-indigo-900/40'

/** Page action menu for saving a recipe as a Markdown file or printing it (or saving as PDF) */
export function RecipeExportMenu({
  markdown,
  filename,
}: {
  /** The recipe as a Markdown document */
  markdown: string
  /** File name for the Markdown download, for example "chocolate-chip-cookies.md" */
  filename: string
}) {
  return (
    <Menu.Root>
      <Menu.Trigger
        render={
          <Button variant="secondary">
            <Inline spacing="sm" align="center">
              <span>Export</span>
              <ChevronDown size={16} aria-hidden />
            </Inline>
          </Button>
        }
      />

      <Menu.Portal>
        <Menu.Positioner className="outline-hidden print:hidden" sideOffset={8} align="end">
          <Menu.Popup className="origin-[var(--transform-origin)] min-w-52 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 py-1 shadow-md outline-hidden transition-[scale,opacity] data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            <Menu.Item
              className={MENU_ITEM_CLASSES}
              onClick={() =>
                downloadTextFile({ filename, content: markdown, type: 'text/markdown' })
              }
            >
              <FileText size={14} aria-hidden />
              <span>Download Markdown (.md)</span>
            </Menu.Item>

            <Menu.Item className={MENU_ITEM_CLASSES} onClick={() => window.print()}>
              <Printer size={14} aria-hidden />
              <span>Print / Save as PDF</span>
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
