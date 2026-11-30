import { Gallery, CoverThumbnail } from "./AlbumGallery"
import { useTimeline, yearURL } from "./timeline"

export const Timeline = () => {
  const timeline = useTimeline()
  if (timeline === undefined) return <p>Loading ...</p>
  return (
    <Gallery>
      {timeline.map(({ year, count, cover }) => (
        <CoverThumbnail
          key={year}
          coverId={cover}
          href={yearURL(year)}
          title={year}
          subtitle={`${count} ${count === 1 ? "photo" : "photos"}`}
        />
      ))}
    </Gallery>
  )
}
