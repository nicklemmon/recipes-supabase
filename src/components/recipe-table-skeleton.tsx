type RecipeTableSkeletonProps = {
  showDietaryPref?: boolean
  showActions?: boolean
}

/** Loading placeholder row for the recipes table */
export function RecipeTableSkeleton({
  showDietaryPref = true,
  showActions = false,
}: RecipeTableSkeletonProps) {
  return (
    <tr className="border-b border-slate-200 dark:border-zinc-800 animate-pulse">
      <td className="p-4">
        <div className="h-5 w-56 bg-gray-200 dark:bg-zinc-800 rounded" />
      </td>
      {showDietaryPref && (
        <td className="p-4 hidden md:table-cell">
          <div className="h-5 w-20 bg-gray-200 dark:bg-zinc-800 rounded" />
        </td>
      )}
      <td className="p-4 text-right">
        <span className="md:hidden h-5 w-16 bg-gray-200 dark:bg-zinc-800 rounded inline-block" />
        <div className="hidden md:inline-flex gap-1">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="w-4 h-4 bg-gray-200 dark:bg-zinc-800 rounded-full" />
          ))}
        </div>
      </td>
      {showActions && (
        <td className="px-1.5 py-2">
          <div className="ml-auto size-11 md:pointer-fine:size-8 bg-gray-200 dark:bg-zinc-800 rounded-lg" />
        </td>
      )}
    </tr>
  )
}
