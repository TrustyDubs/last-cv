import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { parseLinks } from "@/components/utils/linkParser"
import { ImageGrid } from "./image-grid"
import { ImagePlus } from "lucide-react"

/**
 * Class variance authority configuration for list item styling variants.
 * Provides consistent styling options for different list item appearances and states.
 */
const listItemVariants = cva(
  "flex w-full rounded-lg transition-colors",
  {
    variants: {
      /** Visual style variant */
      variant: {
        default: "",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        outline: "border border-input hover:bg-accent hover:text-accent-foreground",
      },
      /** Size variant affecting padding */
      size: {
        default: "p-4",
        sm: "p-2",
        lg: "p-6",
      },
      /** Interactive state styling */
      state: {
        default: "",
        hovered: "bg-muted/50",
        selected: "bg-accent text-accent-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      state: "default",
    },
  }
)

/**
 * Class variance authority configuration for the year column width.
 * Allows customization of the year display area width for different layouts.
 */
const listItemYearVariants = cva(
  "flex-shrink-0 pr-4 text-sm text-muted-foreground",
  {
    variants: {
      /** Width of the year column */
      width: {
        default: "w-32",
        sm: "w-24",
        lg: "w-40",
      },
    },
    defaultVariants: {
      width: "default",
    },
  }
)

/**
 * Props for the ListItem component
 * @interface ListItemProps
 * @extends React.HTMLAttributes<HTMLDivElement>
 * @extends VariantProps<typeof listItemVariants>
 */
export interface ListItemProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof listItemVariants> {
  /** Year or date range to display (e.g., "2023", "2023 - 2024") */
  year?: string
  /** Main heading/title for the list item */
  heading: string
  /** Optional company or organization name */
  company?: string
  /** Optional location information */
  location?: string
  /** Optional description text with support for link parsing */
  description?: string
  /** Whether the item is currently being hovered */
  isHovered?: boolean
  /** Width variant for the year column */
  yearWidth?: VariantProps<typeof listItemYearVariants>["width"]
  /** Content to display when this is an empty state placeholder */
  emptyState?: React.ReactNode
  /** Optional array of images to display below the description */
  images?: Array<{ url: string; caption: string }>
  /** Callback for image upload */
  onImageUpload?: (e: React.ChangeEvent<HTMLInputElement>) => void
  /** Callback for removing an image */
  onRemoveImage?: (index: number) => void
  /** Callback for reordering images */
  onReorderImages?: (newOrder: number[]) => void
  /** Callback for adding an image */
  onAddImage?: () => void
  /** Callback for clicking the list item */
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void
  /** Whether the item is in read-only mode (no editing) */
  readOnly?: boolean
}

/**
 * A flexible list item component following shadcn/ui patterns.
 * 
 * This component provides a consistent layout for displaying CV section items
 * with support for:
 * - Year/date display with configurable width
 * - Heading, company, location, and description fields
 * - Hover states and interactive styling
 * - Empty state handling
 * - Link parsing in descriptions
 * - Responsive design (stacked on mobile, side-by-side on desktop)
 * - Multiple visual variants and sizes
 * 
 * The component uses class-variance-authority (cva) for consistent styling
 * and follows the established shadcn/ui component patterns.
 * 
 * @param props - The component props
 * @returns A formatted list item or empty state display
 * 
 * @example
 * ```tsx
 * // Basic usage for a CV item
 * <ListItem
 *   year="2023 - 2024"
 *   heading="Senior Developer"
 *   company="Tech Corp"
 *   location="San Francisco, CA"
 *   description="Led development of key features..."
 *   isHovered={hoveredId === item.id}
 *   onClick={() => editItem(item)}
 * />
 * ```
 * 
 * @example
 * ```tsx
 * // Empty state usage
 * <ListItem
 *   heading=""
 *   emptyState="No projects added yet. Click 'Add Project' to get started."
 * />
 * ```
 * 
 * @example
 * ```tsx
 * // With custom styling variants
 * <ListItem
 *   year="2023"
 *   heading="Project Title"
 *   variant="outline"
 *   size="lg"
 *   yearWidth="sm"
 * />
 * ```
 */
const ListItem = React.forwardRef<HTMLDivElement, ListItemProps>(
  ({ 
    className, 
    variant, 
    size, 
    state,
    year, 
    heading, 
    company, 
    location,
    description, 
    isHovered = false,
    yearWidth = "default",
    emptyState,
    images,
    onImageUpload,
    onRemoveImage,
    onReorderImages,
    onAddImage,
    onClick,
    readOnly = false,
    ...props 
  }, ref) => {
    const [isInternalHovered, setIsInternalHovered] = React.useState(false)
    const fileInputRef = React.useRef<HTMLInputElement>(null)
    const addImageButtonRef = React.useRef<HTMLButtonElement>(null)
    
    // Handle empty state
    if (emptyState) {
      return (
        <div className="text-center py-8 text-muted-foreground">
          {emptyState}
        </div>
      )
    }

    // Determine state based on hover
    const currentState = (isHovered || isInternalHovered) ? "hovered" : state
    const showAddButton = (isHovered || isInternalHovered) && (onAddImage || onImageUpload) && !readOnly

    const handleAddImageClick = () => {
      if (onImageUpload && fileInputRef.current) {
        fileInputRef.current.click()
      } else if (onAddImage) {
        onAddImage()
      }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (onImageUpload && e.target.files) {
        onImageUpload(e)
        // Reset the input so the same file can be selected again
        e.target.value = ''
      }
    }

    const handleListItemClick = (e: React.MouseEvent<HTMLDivElement>) => {
      // Check if the click target is the add image button or its children
      if (addImageButtonRef.current && 
          (e.target === addImageButtonRef.current || 
           addImageButtonRef.current.contains(e.target as Node))) {
        return // Don't trigger list item click if add image button was clicked
      }
      
      if (onClick && !readOnly) {
        onClick(e)
      }
    }

    return (
      <div
        ref={ref}
        className={cn(
          listItemVariants({ variant, size, state: currentState }),
          !readOnly && "hover:bg-muted/30 cursor-pointer",
          readOnly && "cursor-default",
          "flex-col sm:flex-row relative group",
          className
        )}
        onMouseEnter={() => setIsInternalHovered(true)}
        onMouseLeave={() => setIsInternalHovered(false)}
        {...props}
      >
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Main clickable content area for edit */}
        <div 
          className="flex-1 flex flex-col sm:flex-row"
          onClick={handleListItemClick}
        >
          <div className={cn(
            listItemYearVariants({ width: yearWidth }),
            "sm:flex-shrink-0 sm:pr-4 mb-2 sm:mb-0"
          )}>
            <span className="text-sm text-muted-foreground sm:text-sm">
              {year || 'Unavailable'}
            </span>
          </div>
          <div className="flex-1">
            <h3 className="font-light text-default">
              {heading || 'Untitled'}
            </h3>
            {company && (
              <p className="text-sm text-muted-foreground">
                {company}
              </p>
            )}
            {location && (
              <p className="text-sm font-medium text-inactive">
                {location}
              </p>
            )}
            {description && (
              <p className="mt-1 text-sm text-primary whitespace-pre-wrap">
                {parseLinks(description)}
              </p>
            )}
            {images && images.length > 0 && (
              <div className="mt-3">
                <ImageGrid 
                  images={images} 
                  onRemoveImage={!readOnly ? onRemoveImage : undefined} 
                  onReorderImages={!readOnly ? onReorderImages : undefined} 
                  readOnly={readOnly}
                />
              </div>
            )}
          </div>
        </div>

        {/* Dedicated button area - separate from clickable edit area */}
        {showAddButton && (
          <button
            type="button"
            ref={addImageButtonRef}
            className={cn(
              "absolute top-2 right-2 z-10 flex items-center justify-center w-8 h-8 bg-accent/90 hover:bg-accent rounded-full text-accent-foreground shadow-sm transition-all duration-200",
              (isHovered || isInternalHovered) ? "opacity-100" : "opacity-0"
            )}
            onClick={handleAddImageClick}
            title="Add image"
          >
            <ImagePlus size={16} />
          </button>
        )}
      </div>
    )
  }
)
ListItem.displayName = "ListItem"

export { ListItem, listItemVariants }
