import { useEffect, useState } from "react"

export interface Report001Data {
  col1: string
  col2: string
  col3: string
}

export const useReport001 = (search: string) => {
  const [data, setData] = useState<Report001Data[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const params = new URLSearchParams()
        if (search) {
          params.append('search', search)
        }
        const url = `/api/backend/report001${params.toString() ? `?${params.toString()}` : ''}`
        const response = await fetch(url)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const result = await response.json()
        setData(result)
      } catch (e) {
        setError(e as Error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [search])

  return { data, loading, error }
}
