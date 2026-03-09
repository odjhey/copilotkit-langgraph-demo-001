import { useSearch, useNavigate } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { useReport001 } from "../hooks/useReport001"
import { useFrontendTool } from "@copilotkit/react-core/v2"

import {z} from "zod/v3"


export const Report001 = () => {

  const s = useSearch({from: "/report001"})
  const navigate = useNavigate()
  const [tmpSearch, setTmpSearch] = useState(s.search)
  const { data, loading, error } = useReport001(s.search)

  useFrontendTool({
      name: "updateSearch",
      description: "Update the search query for report001",
      parameters: z.object({
        search: z.string().describe("The search query to filter the report001 data")
      }),
      handler: async ({ search }) => {
        setTmpSearch(search)
      }
    })

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate({
        to: "/report001",
        search: { search: tmpSearch }
      })
    }, 300)

    return () => clearTimeout(timer)
  }, [tmpSearch, navigate])

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return <div>
    <input
      type="text"
      value={tmpSearch}
      onChange={(e) => setTmpSearch(e.target.value)}
      placeholder="Filter by col1..."
      style={{ marginBottom: '1rem', padding: '0.5rem', width: '300px' }}
    />
    <table style={{ borderCollapse: 'collapse', width: '100%' }}>
      <thead>
        <tr>
          <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Col1</th>
          <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Col2</th>
          <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Col3</th>
        </tr>
      </thead>
      <tbody>
        {data.map((row, idx) => (
          <tr key={idx}>
            <td style={{ border: '1px solid #ddd', padding: '8px' }}>{row.col1}</td>
            <td style={{ border: '1px solid #ddd', padding: '8px' }}>{row.col2}</td>
            <td style={{ border: '1px solid #ddd', padding: '8px' }}>{row.col3}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
}