import { format } from "date-fns"
import { useEffect, useState } from "preact/hooks"

let timeline: Promise<TimelineYear[]> | undefined = undefined

const loadTimeline = async (): Promise<TimelineYear[]> => {
  if (timeline === undefined) {
    timeline = fetch("/data/photos-timeline.json").then(async (res) => {
      if (!res.ok) throw new Error(`Failed to load /data/photos-timeline.json!`)
      return res.json()
    })
    timeline.catch(() => {
      timeline = undefined
    })
  }
  return timeline
}

export const useTimeline = (): TimelineYear[] | undefined => {
  const [years, setYears] = useState<TimelineYear[] | undefined>(undefined)
  useEffect(() => {
    let mounted = true
    loadTimeline()
      .then((t) => mounted && setYears(t))
      .catch((err) => console.error(err))
    return () => {
      mounted = false
    }
  }, [])
  return years
}

export const yearURL = (year: string): string => `/takenAt/${year}`
export const monthURL = (year: string, month: string): string => `/takenAt/${year}/${month}`

export const monthName = (year: string, month: string, pattern = "LLLL"): string =>
  format(new Date(`${year}-${month}-01T12:00:00`), pattern)
