import React, { useState, useEffect } from 'react'
import { ImageCarousel } from './image-carousel'
import { TrashIcon } from 'lucide-react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface Image {
  url: string
  caption: string
}

interface ImageGridProps {
  images: Image[]
  onRemoveImage?: (index: number) => void
  onReorderImages?: (newOrder: number[]) => void
  readOnly?: boolean
}

interface SortableImageProps {
  image: Image
  index: number
  onRemove?: (index: number) => void
  onClick?: (index: number) => void
  gridPosition: 'main' | 'secondary' | 'small'
  readOnly?: boolean
}

function SortableImage({
  image,
  index,
  onRemove,
  onClick,
  gridPosition,
  readOnly,
}: SortableImageProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `image-${index}`,
    disabled: readOnly,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
    position: 'relative' as const,
  }

  const [isHovered, setIsHovered] = useState(false)
  const [isTrashHovered, setIsTrashHovered] = useState(false)

  // Build responsive grid position classes

  let className = ''
  if (gridPosition === 'main') {
    // Mobile: full width (6 cols), 2 rows, constrained aspect
    // Tablet/Desktop: 6 cols, 4 rows, 3:2 aspect ratio
    className = 'col-span-6 row-span-2 sm:row-span-4 aspect-[3/2]'
  } else if (gridPosition === 'secondary') {
    // Always 2x2 square
    className = 'col-span-2 row-span-2 aspect-square'
  } else {
    // Always 1x1 square
    className = 'col-span-1 row-span-1 aspect-square'
  }


  const handleRemoveClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onRemove?.(index)
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${className} relative group ${readOnly ? 'cursor-pointer' : (isDragging ? 'cursor-grabbing' : 'cursor-grab')} ${isDragging ? 'z-10' : ''}`}
      onClick={(e) => {
        e.stopPropagation()
        onClick?.(index)
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        setIsTrashHovered(false)
      }}
      {...(!readOnly ? attributes : {})}
      {...(!readOnly ? listeners : {})}
    >
      <div
        className={`w-full h-full relative ${isHovered ? 'ring-2 ring-purple-500 rounded-md' : ''}`}
      >
        <img
          src={image.url}
          alt={image.caption}
          className="w-full h-full object-cover rounded-md"
        />
      </div>
      {/* Trash button - positioned outside the image */}
      {!readOnly && onRemove && isHovered && (
        <button
          className={`absolute -top-3 -right-3 p-1.5 rounded-full z-20 transition-all
            ${isTrashHovered ? 'bg-red-500 border border-white' : 'bg-white border border-black'}`}
          onClick={handleRemoveClick}
          onMouseEnter={() => setIsTrashHovered(true)}
          onMouseLeave={() => setIsTrashHovered(false)}
        >
          <TrashIcon
            className={`h-4 w-4 ${isTrashHovered ? 'text-white' : 'text-black'}`}
          />
        </button>
      )}
      {isDragging && (
        <div className="absolute inset-0 bg-purple-500 bg-opacity-20 border-2 border-purple-500 rounded-md pointer-events-none"></div>
      )}
    </div>
  )
}

export function ImageGrid({
  images,
  onRemoveImage,
  onReorderImages,
  readOnly = false,
}: ImageGridProps) {
  const [carouselOpen, setCarouselOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)

  const handleGridItemClick = (index: number) => {
    setCurrentIndex(index)
    setCarouselOpen(true)
  }
  
  // Desktop: 8 images (1 main + 3 secondary + 4 small)
  // Tablet: 6 images (1 main + 1 secondary + 4 small)
  // Mobile: 7 images (1 main + 6 small in row below)
  const getMaxVisible = () => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 640) return 7 // Mobile
      if (window.innerWidth < 1024) return 6 // Tablet
      return 8 // Desktop
    }
    return 8
  }

  const [maxVisible, setMaxVisible] = useState(getMaxVisible)

  useEffect(() => {
    const handleResize = () => setMaxVisible(getMaxVisible())
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Calculate how many images don't fit in the grid
  const extraImagesCount =
    images.length > maxVisible ? images.length - maxVisible + 1 : 0
  const visibleImages =
    extraImagesCount > 0 ? images.slice(0, maxVisible - 1) : images

  // Get position for each image based on current layout
  const getGridPosition = (index: number): 'main' | 'secondary' | 'small' => {
    if (maxVisible === 7) {
      // Mobile: first is main, rest are small
      return index === 0 ? 'main' : 'small'
    } else if (maxVisible === 6) {
      // Tablet: 1 main, 1 secondary, rest small
      if (index === 0) return 'main'
      if (index === 1) return 'secondary'
      return 'small'
    } else {
      // Desktop: 1 main, 3 secondary (indices 1-3), rest small
      if (index === 0) return 'main'
      if (index >= 1 && index <= 3) return 'secondary'
      return 'small'
    }
  }

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    if (readOnly) return

    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = Number(active.id.toString().replace('image-', ''))
      const newIndex = Number(over.id.toString().replace('image-', ''))
      const newOrder = Array.from(
        {
          length: images.length,
        },
        (_, i) => i,
      )
      const reorderedIndices = arrayMove(newOrder, oldIndex, newIndex)
      onReorderImages?.(reorderedIndices)
    }
  }

  return (
    <>
      <div
        className="grid gap-2 sm:gap-3 lg:gap-4 w-full
                   grid-cols-6 auto-rows-fr
                   sm:grid-cols-8 auto-rows-fr
                   lg:grid-cols-10 auto-rows-fr
                   h-auto sm:max-h-[360px] lg:max-h-[360px]"
        onClick={() => {
          if (!carouselOpen && !readOnly) {
            setCurrentIndex(0)
            setCarouselOpen(true)
          }
        }}
      >
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={visibleImages.map((_, index) => `image-${index}`)}
            strategy={rectSortingStrategy}
          >
            {visibleImages.map((image, index) => {
              const gridPosition = getGridPosition(index)
              return (
                <SortableImage
                  key={`image-${index}`}
                  image={image}
                  index={index}
                  onRemove={onRemoveImage}
                  onClick={handleGridItemClick}
                  gridPosition={gridPosition}
                  readOnly={readOnly}
                />
              )
            })}
          </SortableContext>
        </DndContext>
        {/* "More images" indicator */}
        {extraImagesCount > 0 && (
          <div
            className="col-span-1 row-span-1 aspect-square bg-gray-200 rounded-md flex items-center justify-center"
            onClick={(e) => {
              e.stopPropagation()
              handleGridItemClick(maxVisible - 1)
            }}
          >
            <span className="text-lg font-medium text-gray-700">
              +{extraImagesCount}
            </span>
          </div>
        )}
      </div>
      {carouselOpen && (
        <ImageCarousel
          images={images}
          currentIndex={currentIndex}
          setCurrentIndex={setCurrentIndex}
          onClose={() => setCarouselOpen(false)}
        />
      )}
    </>
  )
}