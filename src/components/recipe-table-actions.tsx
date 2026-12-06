import { Link } from '@tanstack/react-router'
import { Tooltip } from '@base-ui/react/tooltip'
import { Eye, Pencil } from 'lucide-react'
import { Button } from './button'
import { Inline } from './inline'
import { NavTooltipBody } from './nav-tooltip'
import { SrOnly } from './sr-only'

const ACTION_ICON_SIZE = 16

const ACTION_LINK_CLASSES = 'size-8 p-0 rounded-lg'

type RecipeTableActionsProps = {
  recipeTitle: string
  params: {
    category: string
    subcategory: string
    recipe: string
  }
  /** Page the user came from, so the recipe page can link back to it */
  from?: string
  /** Shows the edit link. Only pass true when the user is signed in. */
  canEdit?: boolean
}

/** Compact per-row links (view, and edit when signed in) for a recipes table. */
export function RecipeTableActions({
  recipeTitle,
  params,
  from,
  canEdit = false,
}: RecipeTableActionsProps) {
  return (
    <Inline spacing="xs" className="flex-nowrap justify-end">
      <Tooltip.Root>
        <Tooltip.Trigger
          render={
            <Button asChild variant="secondary" className={ACTION_LINK_CLASSES}>
              <Link
                to="/recipes/$category/$subcategory/$recipe/view"
                params={params}
                search={from ? { from } : {}}
              >
                <Eye size={ACTION_ICON_SIZE} aria-hidden="true" />
                <SrOnly>View {recipeTitle}</SrOnly>
              </Link>
            </Button>
          }
        />
        <NavTooltipBody>View</NavTooltipBody>
      </Tooltip.Root>

      {canEdit ? (
        <Tooltip.Root>
          <Tooltip.Trigger
            render={
              <Button asChild variant="secondary" className={ACTION_LINK_CLASSES}>
                <Link to="/recipes/$category/$subcategory/$recipe/edit" params={params}>
                  <Pencil size={ACTION_ICON_SIZE} aria-hidden="true" />
                  <SrOnly>Edit {recipeTitle}</SrOnly>
                </Link>
              </Button>
            }
          />
          <NavTooltipBody>Edit</NavTooltipBody>
        </Tooltip.Root>
      ) : null}
    </Inline>
  )
}
