'use client'

import Image from 'next/image'
import { usePhotoZoom } from './use-photo-zoom'
import { useLayoutEffect, useRef, useState } from 'react'
import type { Photo } from '@/lib/photos'

type Props = {
  photo: Pick<Photo, 'urlFull' | 'url' | 'width' | 'height' | 'altDescription' | 'title' | 'blurDataURL'>
  origin?: DOMRect
  direction?: number
  lightbox?: boolean
}

export function FullPhoto({ photo, origin, direction = 0, lightbox }: Props) {
  const { view, dragging, controls } = usePhotoZoom()
  const zoomed = view.scale > 1
  const ref = useRef<HTMLImageElement>(null)
  const [fallback, setFallback] = useState(false)
  const src = fallback ? photo.url : photo.urlFull

  useLayoutEffect(() => {
    const image = ref.current
    if (!image || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = image.getBoundingClientRect()
    if (!box.width || !box.height) return
    if (origin && !direction) {
      const dx = origin.left + origin.width / 2 - box.left - box.width / 2
      const dy = origin.top + origin.height / 2 - box.top - box.height / 2
      image.animate(
        [{ transform: `translate(${dx}px,${dy}px) scale(${origin.width / box.width})` }, { transform: 'none' }],
        { duration: 300, easing: 'cubic-bezier(.2,.8,.25,1)' },
      )
    } else if (direction) {
      image.animate(
        [
          { opacity: 0.3, transform: `translateX(${direction * 36}px)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 230, easing: 'ease-out' },
      )
    }
  }, [origin, direction])

  return (
    <button
      type="button"
      {...controls}
      data-zoomed={zoomed}
      aria-label={zoomed ? 'Reset photo zoom' : 'Zoom in on photo'}
      className={
        'relative mx-auto block max-w-full select-none overflow-hidden ' +
        (zoomed ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in')
      }
      style={{ touchAction: zoomed ? 'none' : 'pan-y' }}
    >
      <Image
        ref={ref}
        draggable={false}
        style={{
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          transition: dragging ? 'none' : undefined,
        }}
        src={src}
        unoptimized
        loading="eager"
        fetchPriority="high"
        width={photo.width}
        height={photo.height}
        alt={photo.altDescription || photo.title || 'Photograph'}
        placeholder={photo.blurDataURL ? 'blur' : 'empty'}
        blurDataURL={photo.blurDataURL || undefined}
        onError={() => setFallback(true)}
        className={
          'mx-auto block w-auto max-w-full object-contain motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out ' +
          (lightbox ? 'max-h-[70vh] lg:max-h-[85vh]' : 'max-h-[72svh]')
        }
      />
    </button>
  )
}
