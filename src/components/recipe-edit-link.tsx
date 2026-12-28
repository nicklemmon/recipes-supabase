import { Link } from '@tanstack/react-router'
import { Tooltip } from '@base-ui/react/tooltip'
import { Pencil } from 'lucide-react'
import { Button } from './button'
import { NavTooltipBody } from './nav-tooltip'
import { SrOnly } from './sr-only'

type RecipeEditLinkProps = {
  recipeTitle: string
  params: {
    category: string
    subcategory: string
    recipe: string
  }
}

/** Icon link to a recipe's edit page, for a row in a recipes table. Show it only when signed in. */
export function RecipeEditLink({ recipeTitle, params }: RecipeEditLinkProps) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        render={
          // Large enough to tap, smaller for a mouse
          <Button
            asChild
            variant="secondary"
            className="size-11 md:pointer-fine:size-8 p-0 rounded-lg"
          >
            <Link to="/recipes/$category/$subcategory/$recipe/edit" params={params}>
              <Pencil size={16} aria-hidden="true" />
              <SrOnly>Edit {recipeTitle}</SrOnly>
            </Link>
          </Button>
        }
      />
      <NavTooltipBody>Edit</NavTooltipBody>
    </Tooltip.Root>
  )
}
