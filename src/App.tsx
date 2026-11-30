import { Fragment } from "preact"
import { LocationProvider, Route, Router } from "preact-iso"
import { createGlobalStyle, ThemeProvider } from "styled-components"
import { Album } from "./Album"
import { AlbumGallery } from "./AlbumGallery"
import { Navigation } from "./Navigation"
import { Photos } from "./Photos"
import { PhotosByMonth } from "./PhotosByMonth"
import { PhotosByTag } from "./PhotosByTag"
import { PhotosByYear } from "./PhotosByYear"
import "./reset.css"
import { Tags } from "./Tags"
import { Timeline } from "./Timeline"
import { ScrollingProvider } from "./useScroll"

const theme = {
  mobileBreakpoint: "500px",
  desktopBreakpoint: "1000px",
}

const GlobalStyle = createGlobalStyle`

:root {
  --background-color-dark: #191919;
  --text-color-light: #ffffffd9;
  --text-shadow: -1px 1px 2px #00000099, 1px 1px 2px #00000099, 1px -1px 2px #00000099, -1px -1px 2px #00000099;
  --headline-font-family: 'Raleway', serif;
  --headline-normal-font-weight: 500;
  --headline-thin-font-weight: 100;
  --headline-bold-font-weight: 700;
  --text-font-family: 'Roboto', serif;
  --text-normal-font-weight: 400;
  --grid-gap: 16px;
  --mobile-breakpoint: ${theme.mobileBreakpoint};
  --desktop-breakpoint: ${theme.desktopBreakpoint};
  --content-max-width: 700px;
}
html {
  background-color: var(--background-color-dark);
}
body {
  font-family: var(--text-font-family);
  font-weight: var(--text-normal-font-weight);
  font-size: 16px;
  h1, h2, h3, h4, h5, h6 {
    font-family: var(--headline-font-family);
    font-weight: var(--headline-thin-font-weight);
  }
}
`

const AlbumsPage = () => (
  <Fragment>
    <Navigation />
    <AlbumGallery />
  </Fragment>
)
const PhotosPage = () => (
  <Fragment>
    <Navigation />
    <Photos />
  </Fragment>
)
const SinglePhotoPage = ({ photoId }: { photoId: string }) => <Photos photoId={photoId} />
const AlbumPage = ({ albumId }: { albumId: string }) => (
  <Fragment>
    <Navigation />
    <Album albumId={albumId} />
  </Fragment>
)

const MonthAlbumPage = ({
  year,
  month,
  photoId,
}: {
  year: string
  month: string
  photoId?: string
}) => (
  <Fragment>
    <Navigation />
    <PhotosByMonth year={year} month={month} photoId={photoId} />
  </Fragment>
)
const YearAlbumPage = ({ year, photoId }: { year: string; photoId?: string }) => (
  <Fragment>
    <Navigation />
    <PhotosByYear year={year} photoId={photoId} />
  </Fragment>
)
const TimelinePage = () => (
  <Fragment>
    <Navigation />
    <Timeline />
  </Fragment>
)
const PhotoPage = ({ albumId, photoId }: { albumId: string; photoId: string }) => (
  <Album albumId={albumId} photoId={photoId} />
)

const TagsPage = () => (
  <Fragment>
    <Navigation />
    <Tags />
  </Fragment>
)

const TaggedPhotoPage = ({ tag, photoId }: { tag: string; photoId?: string }) => (
  <Fragment>
    <Navigation />
    <PhotosByTag tag={tag} photoId={photoId} />
  </Fragment>
)

export const App = () => {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <ScrollingProvider>
        <LocationProvider>
          <Router>
            <Route path="/" component={AlbumsPage} />
            <Route path="/photos" component={PhotosPage} />
            <Route path="/photo/:photoId" component={SinglePhotoPage} />
            <Route path="/album/:albumId" component={AlbumPage} />
            <Route path="/takenAt" component={TimelinePage} />
            <Route path="/takenAt/:year" component={YearAlbumPage} />
            <Route path="/takenAt/:year/photo/:photoId" component={YearAlbumPage} />
            <Route path="/takenAt/:year/:month" component={MonthAlbumPage} />
            <Route path="/takenAt/:year/:month/:photoId" component={MonthAlbumPage} />
            <Route path="/album/:albumId/photo/:photoId" component={PhotoPage} />
            <Route path="/tag/:tag/:photoId" component={TaggedPhotoPage} />
            <Route path="/tag/:tag" component={TaggedPhotoPage} />
            <Route path="/tags" component={TagsPage} />
          </Router>
        </LocationProvider>
      </ScrollingProvider>
    </ThemeProvider>
  )
}
