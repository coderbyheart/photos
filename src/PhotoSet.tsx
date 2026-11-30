import type { ComponentChildren } from "preact"
import { Fragment } from "preact"
import { useEffect, useRef, useState } from "preact/hooks"
import { useLocation } from "preact-iso"
import { PhotoThumb } from "./Album"
import { Gallery } from "./AlbumGallery"
import { LoadMoreButton } from "./LoadMoreButton"
import { Photo } from "./Photo"
import { sized } from "./resized"

const photosPerPage = 50

/**
 * Renders a list of photos as a gallery, and the selected photo (if any) above it.
 */
export const PhotoSet = ({
  photos,
  photoId,
  galleryURL,
  photoURL,
  header,
}: {
  photos: string[]
  photoId?: string
  galleryURL: string
  photoURL: (photoId: string) => string
  header?: ComponentChildren
}) => {
  const [page, setPage] = useState(1)
  const savedScroll = useRef<number | null>(null)
  const { route } = useLocation()
  // Reset pagination when the set changes
  useEffect(() => {
    setPage(1)
  }, [galleryURL])
  // Restore scroll position when closing a photo
  useEffect(() => {
    if (photoId !== undefined) {
      if (savedScroll.current === null) savedScroll.current = window.scrollY
    } else if (savedScroll.current !== null) {
      const pos = savedScroll.current
      savedScroll.current = null
      requestAnimationFrame(() => window.scrollTo({ top: pos }))
    }
  }, [photoId])
  const getNextPhotoId = (increment = 1) =>
    photos[(photos.indexOf(photoId ?? photos[0]) + increment) % photos.length]
  const visiblePhotos = photos.slice(0, page * photosPerPage)
  return (
    <Fragment>
      {photoId === undefined && header}
      {photoId && (
        <Photo
          id={photoId}
          onClose={() => {
            route(galleryURL)
          }}
          onPrev={() => {
            let k = photos.indexOf(photoId) - 1
            if (k < 0) k = photos.length - 1
            route(photoURL(photos[k]))
            window.scrollTo({ top: 0 })
          }}
          onNext={() => {
            route(photoURL(getNextPhotoId()))
            window.scrollTo({ top: 0 })
          }}
          onLoad={(size) => {
            // Preload next image
            fetch(`/data/photos/${getNextPhotoId(2)}.json`)
              .then((res) => res.json())
              .then(({ url }) => fetch(sized(size, { url }), { mode: "no-cors" }))
              .catch(() => {
                console.error(`Failed to load /data/photos/${getNextPhotoId(2)}.json!`)
              })
          }}
        />
      )}
      <Gallery>
        {visiblePhotos.map((id) => (
          <PhotoThumb
            id={id}
            key={id}
            onClick={() => {
              savedScroll.current = window.scrollY
              route(photoURL(id))
              window.scrollTo({ top: 0 })
            }}
          />
        ))}
      </Gallery>
      {visiblePhotos.length < photos.length && (
        <LoadMoreButton
          onVisible={() => setPage((page) => page + 1)}
          onClick={() => setPage((page) => page + 1)}
        />
      )}
    </Fragment>
  )
}
