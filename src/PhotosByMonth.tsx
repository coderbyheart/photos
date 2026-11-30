import { useEffect, useState } from "preact/hooks"
import { PeriodHeader, type PeriodLink } from "./PeriodHeader"
import { PhotoSet } from "./PhotoSet"
import { monthName, monthURL, useTimeline, yearURL } from "./timeline"

export const PhotosByMonth = ({
  photoId,
  year,
  month,
}: {
  photoId?: string
  year: string
  month: string
}) => {
  const [photos, setPhotos] = useState<string[] | undefined>(undefined)
  const timeline = useTimeline()
  useEffect(() => {
    let mounted = true
    setPhotos(undefined)
    fetch(`/data/photos-byMonth-${year}-${month}.json`)
      .then((res) => res.json())
      .then((p) => mounted && setPhotos(p))
      .catch(() => {
        console.error(`Failed to load /data/photos-byMonth-${year}-${month}.json!`)
        if (mounted) setPhotos([])
      })
    return () => {
      mounted = false
    }
  }, [year, month])
  if (photos === undefined) return <p>Loading ...</p>
  if (photos.length === 0) return <p>No photos found.</p>

  // Find adjacent months (timeline is sorted newest first)
  const months = (timeline ?? []).flatMap(({ year, months }) =>
    months.map(({ month }) => ({ year, month })),
  )
  const k = months.findIndex((m) => m.year === year && m.month === month)
  const toLink = (m?: { year: string; month: string }): PeriodLink | undefined =>
    m === undefined
      ? undefined
      : { href: monthURL(m.year, m.month), label: monthName(m.year, m.month, "LLL yyyy") }

  return (
    <PhotoSet
      photos={photos}
      photoId={photoId}
      galleryURL={monthURL(year, month)}
      photoURL={(id) => `${monthURL(year, month)}/${encodeURIComponent(id)}`}
      header={
        <PeriodHeader
          title={monthName(year, month, "LLLL yyyy")}
          prev={k >= 0 ? toLink(months[k + 1]) : undefined}
          next={k > 0 ? toLink(months[k - 1]) : undefined}
        >
          <p>
            {photos.length} {photos.length === 1 ? "photo" : "photos"} &middot;{" "}
            <a href={yearURL(year)}>all of {year}</a>
          </p>
        </PeriodHeader>
      }
    />
  )
}
