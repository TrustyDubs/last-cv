import React, { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { XIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
interface Image {
  url: string
  caption: string
}
interface ImageCarouselProps {
  images: Image[]
  currentIndex: number
  setCurrentIndex: (index: number) => void
  onClose: () => void
}
export function ImageCarousel({
  images,
  currentIndex,
  setCurrentIndex,
  onClose,
}: ImageCarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null)
  const goToPrevious = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentIndex(currentIndex === 0 ? images.length - 1 : currentIndex - 1)
  }
  const goToNext = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentIndex((currentIndex + 1) % images.length)
  }
  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex(
          currentIndex === 0 ? images.length - 1 : currentIndex - 1,
        )
      } else if (e.key === 'ArrowRight') {
        setCurrentIndex((currentIndex + 1) % images.length)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentIndex, images.length, onClose, setCurrentIndex])
  // Scroll to current image when index changes
  useEffect(() => {
    if (carouselRef.current) {
      const scrollContainer = carouselRef.current
      const imageElements = scrollContainer.querySelectorAll('.carousel-item')
      if (imageElements[currentIndex]) {
        imageElements[currentIndex].scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        })
      }
    }
  }, [currentIndex])
  
  // Prevent body scroll when carousel is open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [])
  
  return createPortal(
    <div
      className="fixed inset-0 bg-black bg-opacity-90 z-[100] flex flex-col"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        className="absolute top-4 right-4 text-white p-2 rounded-full hover:bg-gray-800 z-10"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      >
        <XIcon size={24} />
      </button>
      {/* Navigation arrows */}
      <button
        className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white p-2 rounded-full hover:bg-gray-800 z-10"
        onClick={goToPrevious}
      >
        <ChevronLeftIcon size={36} />
      </button>
      <button
        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white p-2 rounded-full hover:bg-gray-800 z-10"
        onClick={goToNext}
      >
        <ChevronRightIcon size={36} />
      </button>
      {/* Carousel content */}
      <div
        ref={carouselRef}
        className="flex-1 flex overflow-x-auto snap-x snap-mandatory hide-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {images.map((image, index) => (
          <div
            key={index}
            className="carousel-item w-full h-full flex-shrink-0 snap-center flex flex-col justify-center items-center p-8"
          >
            <div className="relative max-h-[80vh] max-w-[90vw]">
              <img
                src={image.url}
                alt={image.caption}
                className="max-h-[80vh] max-w-[90vw] object-contain"
              />
            </div>
            <div className="mt-4 text-white text-center max-w-[90vw]">
              <p className="text-lg">{image.caption}</p>
              <p className="text-sm text-gray-400">
                Image {index + 1} of {images.length}
              </p>
            </div>
          </div>
        ))}
      </div>
      {/* Image counter */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white">
        {currentIndex + 1} / {images.length}
      </div>
    </div>,
    document.body
  )
}
