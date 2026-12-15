import { promises as fs } from "fs"
import * as path from "path"
import externalLinks from "rehype-external-links"
import format from "rehype-format"
import html from "rehype-stringify"
import { remark } from "remark"
import extract from "remark-extract-frontmatter"
import frontmatter from "remark-frontmatter"
import remark2rehype from "remark-rehype"
import yaml from "yaml"

const toHTML = remark()
  .use(frontmatter, ["yaml"])
  .use(extract, { yaml: yaml.parse })
  .use(remark2rehype)
  .use(externalLinks, {
    target: "_blank",
    rel: ["noopener", "noreferrer"],
  })
  .use(format)
  .use(html)

const photosPerPage = 50

const writeFile = async (target, data) => fs.writeFile(target, JSON.stringify(data), "utf-8")

const parse = async (el) =>
  new Promise((resolve, reject) =>
    toHTML.process(el, (err, file) => {
      if (err !== undefined && err !== null) return reject(err)
      return resolve({
        ...file.data,
        html: file.value.length > 0 ? file.value : undefined,
      })
    }),
  )

const main = async () => {
  const dataFolder = path.join(process.cwd(), "public", "data", "photos")
  await fs.mkdir(dataFolder, {
    recursive: true,
  })

  // Albums
  const albumsByPhoto = fs
    .readdir(path.join(process.cwd(), "data", "albums"))
    .then(async (files) => {
      const albums = await Promise.all(
        files
          .filter((s) => s.endsWith(".md"))
          .map(async (album) => ({
            slug: album.replace(/\.md$/, ""),
            doc: await parse(
              await fs.readFile(path.join(process.cwd(), "data", "albums", album), "utf-8"),
            ),
          })),
      )

      albums.sort(({ doc: { createdAt: a } }, { doc: { createdAt: b } }) => b.localeCompare(a))

      await writeFile(
        path.join(process.cwd(), "public", "data", `albums.json`),
        albums.reduce((albums, album) => {
          const { slug, doc } = album
          return {
            ...albums,
            [slug]: doc,
          }
        }, {}),
      )

      // Index which albums each photo is part of
      return albums.reduce((albumsByPhoto, { slug, doc }) => {
        for (const photo of (doc.photos ?? []).map(String)) {
          if (albumsByPhoto[photo] === undefined) albumsByPhoto[photo] = []
          albumsByPhoto[photo].push({ id: slug, title: doc.title })
        }
        return albumsByPhoto
      }, {})
    })

  return Promise.all([
    albumsByPhoto,
    // Photos
    fs.readdir(path.join(process.cwd(), "data", "photos")).then(async (files) => {
      const photoAlbums = await albumsByPhoto
      const photos = files.filter((s) => s.endsWith(".md"))
      await writeFile(path.join(process.cwd(), "public", "data", `stats.json`), {
        photos: photos.length,
      })
      const tags = {}
      const photoDocs = await Promise.all(
        photos.map(async (f) => {
          const p = path.parse(f)
          const source = path.join(process.cwd(), "data", "photos", f)
          const target = path.join(process.cwd(), "public", "data", "photos", `${p.name}.json`)
          const doc = await parse(await fs.readFile(source, "utf-8"))
          const slug = path.parse(f).name
          doc.tags
            ?.map((tag) => tag.toLowerCase())
            .forEach((tag) => {
              if (tags[tag] === undefined) {
                tags[tag] = [slug]
              } else {
                tags[tag].push(slug)
              }
            })
          // Only write if changed (albums may change without the photo changing)
          const data = JSON.stringify({ ...doc, albums: photoAlbums[slug] })
          let existing = undefined
          try {
            existing = await fs.readFile(target, "utf-8")
          } catch {}
          if (existing !== data) {
            await fs.writeFile(target, data, "utf-8")
          }
          return { slug, doc }
        }),
      )
      // Sort photos by date taken, write paginated
      photoDocs.sort(
        ({ slug: slugA, doc: { takenAt: a } }, { slug: slugB, doc: { takenAt: b } }) => {
          if (a === undefined) throw new Error(`Photo ${slugA} is missing takenAt`)
          if (b === undefined) throw new Error(`Photo ${slugB} is missing takenAt`)
          return b.localeCompare(a)
        },
      )
      const photoPages = photoDocs.reduce(
        (chunks, { slug }) => {
          if ((chunks[chunks.length - 1].length ?? 0) >= photosPerPage) {
            chunks.push([])
          }
          chunks[chunks.length - 1].push(slug)
          return chunks
        },
        [[]],
      )
      await Promise.all(
        photoPages.map((page, k) =>
          writeFile(path.join(process.cwd(), "public", "data", `photos-takenAt-${k}.json`), page),
        ),
      )
      // Group by year and month
      const photoMonths = photoDocs.reduce((photosByMonth, { slug, doc }) => {
        const month = doc.takenAt.substr(0, 7)
        if (photosByMonth[month] === undefined) {
          photosByMonth[month] = []
        }
        photosByMonth[month].push(slug)
        return photosByMonth
      }, {})
      await Promise.all(
        Object.entries(photoMonths).map(([month, slugs]) =>
          writeFile(
            path.join(process.cwd(), "public", "data", `photos-byMonth-${month}.json`),
            slugs,
          ),
        ),
      )
      // Group by year
      const photoYears = Object.entries(photoMonths).reduce((photosByYear, [month, slugs]) => {
        const year = month.substr(0, 4)
        if (photosByYear[year] === undefined) {
          photosByYear[year] = []
        }
        photosByYear[year].push(...slugs)
        return photosByYear
      }, {})
      await Promise.all(
        Object.entries(photoYears).map(([year, slugs]) =>
          writeFile(
            path.join(process.cwd(), "public", "data", `photos-byYear-${year}.json`),
            slugs,
          ),
        ),
      )
      // Write timeline index (years and months, newest first)
      const timeline = Object.entries(photoYears)
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([year, slugs]) => ({
          year,
          count: slugs.length,
          cover: slugs[0],
          months: Object.entries(photoMonths)
            .filter(([month]) => month.startsWith(`${year}-`))
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([month, slugs]) => ({
              month: month.substr(5, 2),
              count: slugs.length,
              cover: slugs[0],
            })),
        }))
      await writeFile(path.join(process.cwd(), "public", "data", `photos-timeline.json`), timeline)
      // Write tags
      await writeFile(path.join(process.cwd(), "public", "data", `photos-tags.json`), tags)
    }),
  ])
}

main()
