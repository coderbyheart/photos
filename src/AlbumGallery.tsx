import { format } from "date-fns"
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks"
import styled from "styled-components"
import { sized } from "./resized"
import { rotateStyle } from "./rotation"
import { useLocation } from "preact-iso"

export const Gallery = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  @media (min-width: ${(props) => props.theme.mobileBreakpoint}) {
    grid-gap: var(--grid-gap);
    margin: var(--grid-gap);
    grid-template-columns: repeat(auto-fit, minmax(calc(var(--mobile-breakpoint) / 2), 1fr));
  }
`
export const AlbumThumb = styled.div`
  &:after {
    content: "";
    display: block;
    padding-bottom: 100%;
  }
  background-size: cover;

  position: relative;
  cursor: pointer;
`
export const VideoThumb = styled.div`
  &:after {
    content: "";
    display: block;
    padding-bottom: 100%;
  }
  background-color: #333;
  position: relative;
  cursor: pointer;
  background-position: center;
`
const Info = styled.div`
  position: absolute;
  color: var(--text-color-light);
  text-shadow: var(--text-shadow);
  padding: var(--grid-gap);
  bottom: 0;
  left: 0;
  h2 {
    font-size: 18px;
    font-weight: var(--headline-normal-font-weight);
  }
  p {
    font-size: 14px;
  }
`
// The cover is a separate layer, so it can be rotated without rotating the text
const CoverImage = styled.div`
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: 50% 50%;
`
const StyledLink = styled.a`
  color: var(--text-color-light);
  text-decoration: none;
`

export const AlbumGallery = () => {
  const [albums, setAlbums] = useState<Album[]>([])
  useEffect(() => {
    fetch("/data/albums.json")
      .then((res) => res.json())
      .then((albums: Record<string, Album>) =>
        setAlbums(Object.entries(albums).map(([id, album]) => ({ ...album, id }))),
      )
      .catch(() => {
        console.error(`Failed to load albums`)
      })
  }, [])

  if (albums.length === 0) return <p>Loading ...</p>
  return (
    <Gallery>
      {albums.map((album, k) => (
        <AlbumThumbnail key={k} album={album} id={`${k}`} />
      ))}
    </Gallery>
  )
}

const AlbumThumbnail = ({ album }: { album: Album; id: string }) => (
  <CoverThumbnail
    coverId={album.cover ?? album.photos[0]}
    href={`/album/${encodeURIComponent(album.id)}`}
    title={album.title}
    subtitle={`${album.photos.length} photos · ${format(new Date(album.createdAt), "d. LLLL yyyy")}`}
  />
)

export const CoverThumbnail = ({
  coverId,
  href,
  title,
  subtitle,
}: {
  coverId?: string
  href: string
  title: string
  subtitle?: string
}) => {
  const el = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [cover, setCover] = useState<Photo | undefined>(undefined)
  const { route } = useLocation()

  useLayoutEffect(() => {
    if (el.current !== null) {
      const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.intersectionRatio) {
            setVisible(true)
            observer.unobserve(entry.target)
          }
        })
      })
      observer.observe(el.current)
    }
  }, [el])

  useEffect(() => {
    if (!visible) return
    if (coverId === undefined) return
    fetch(`/data/photos/${coverId}.json`)
      .then((res) => res.json())
      .then((p) => {
        setCover(p)
      })
      .catch(() => {
        console.error(`Failed to load photo data: ${coverId}`)
      })
  }, [visible, coverId])

  return (
    <AlbumThumb
      ref={el}
      onClick={() => {
        route(href)
      }}
    >
      {cover && el.current !== null && (
        <CoverImage
          style={{
            backgroundImage: `url(${sized(
              {
                width: el.current.clientWidth,
                height: el.current.clientHeight,
              },
              cover,
            )})`,
            ...rotateStyle(cover),
          }}
        />
      )}
      <StyledLink href={href}>
        <Info>
          <h2>{title}</h2>
          {subtitle !== undefined && <p>{subtitle}</p>}
        </Info>
      </StyledLink>
    </AlbumThumb>
  )
}
