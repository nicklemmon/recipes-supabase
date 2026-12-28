import { cn } from '../helpers/dom'
import { RecipeTableSkeleton } from './recipe-table-skeleton'
import { SrOnly } from './sr-only'

type RecipeTablePendingProps = {
  showDietaryPref?: boolean
  /** Leaves room for the edit links that signed-in people see */
  showActions?: boolean
  caption?: string
}

/** Route pending UI for recipe list tables. */
export function RecipeTablePending({
  showDietaryPref = true,
  showActions = false,
  caption = 'Recipes',
}: RecipeTablePendingProps) {
  return (
    <div
      aria-busy="true"
      aria-label={`Loading ${caption.toLowerCase()}`}
      className="border border-x-0 border-slate-200 dark:border-zinc-700 w-full"
    >
      <table className="w-full table-fixed text-left text-md border-collapse text-slate-700 dark:text-zinc-300">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b-2 border-slate-200 dark:border-zinc-700">
          <tr>
            <th
              className={cn(
                !showActions && 'w-[65%]',
                'md:w-[45%] font-medium p-4 dark:text-zinc-200',
              )}
            >
              Recipe
            </th>
            {showDietaryPref && (
              <th className="font-medium p-4 hidden md:table-cell dark:text-zinc-200">
                Dietary pref.
              </th>
            )}
            <th
              className={cn(
                showActions && 'w-25 md:w-auto',
                'font-medium p-4 text-right dark:text-zinc-200',
              )}
            >
              Rating
            </th>
            {showActions && (
              <th className="w-14">
                <SrOnly>Actions</SrOnly>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 5 }).map((_, index) => (
            <RecipeTableSkeleton
              key={index}
              showDietaryPref={showDietaryPref}
              showActions={showActions}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
