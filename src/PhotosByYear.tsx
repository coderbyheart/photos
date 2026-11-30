import { useEffect, useState } from "preact/hooks"
import { PeriodHeader, PeriodNav } from "./PeriodHeader"
import { PhotoSet } from "./PhotoSet"
import { monthName, monthURL, useTimeline, yearURL } from "./timeline"

export const PhotosByYear = ({ photoId, year }: { photoId?: string; year: string }) => {
  const [photos, setPhotos] = useState<string[] | undefined>(undefined)
  const timeline = useTimeline()
  useEffect(() => {
    let mounted = true
    setPhotos(undefined)
    fetch(`/data/photos-byYear-${year}.json`)
      .then((res) => res.json())
      .then((p) => mounted && setPhotos(p))
      .catch(() => {
        console.error(`Failed to load /data/photos-byYear-${year}.json!`)
        if (mounted) setPhotos([])
      })
    return () => {
      mounted = false
    }
  }, [year])
  if (photos === undefined) return <p>Loading ...</p>
  if (photos.length === 0) return <p>No photos found.</p>

  // Timeline is sorted newest first
  const k = (timeline ?? []).findIndex((y) => y.year === year)
  const prev = k >= 0 ? timeline?.[k + 1] : undefined
  const next = k > 0 ? timeline?.[k - 1] : undefined
  // List months in chronological order
  const months = [...(timeline?.[k]?.months ?? [])].reverse()

  return (
    <PhotoSet
      photos={photos}
      photoId={photoId}
      galleryURL={yearURL(year)}
      photoURL={(id) => `${yearURL(year)}/photo/${encodeURIComponent(id)}`}
      header={
        <PeriodHeader
          title={year}
          prev={prev && { href: yearURL(prev.year), label: prev.year }}
          next={next && { href: yearURL(next.year), label: next.year }}
        >
          <p>
            {photos.length} {photos.length === 1 ? "photo" : "photos"} &middot;{" "}
            <a href="/takenAt">all years</a>
          </p>
          {months.length > 0 && (
            <PeriodNav>
              {months.map(({ month, count }) => (
                <a href={monthURL(year, month)} key={month}>
                  {monthName(year, month)}
                  <span>{count}</span>
                </a>
              ))}
            </PeriodNav>
          )}
        </PeriodHeader>
      }
    />
  )
}
