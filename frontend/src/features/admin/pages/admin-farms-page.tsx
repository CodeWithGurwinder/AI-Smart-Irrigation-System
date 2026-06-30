import { useState } from 'react'
import { useFarms } from '@/hooks/use-farms'
import { PageHeader } from '@/components/common/page-header'
import { SearchInput } from '@/components/common/search-input'
import { LoadingPage } from '@/components/common/loading-page'
import { StatusBadge } from '@/components/common/status-badge'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate, formatNumber } from '@/lib/utils'

export function AdminFarmsPage() {
  const [search, setSearch] = useState('')
  const { data: farms, isLoading } = useFarms({ q: search })

  if (isLoading) return <LoadingPage />

  return (
    <div>
      <PageHeader title="All Farms" description="Platform-wide farm registry" />

      <div className="mb-6 max-w-sm">
        <SearchInput value={search} onChange={setSearch} placeholder="Search farms..." />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">Farm Name</th>
                  <th className="text-left p-4 font-medium">Location</th>
                  <th className="text-left p-4 font-medium">Area</th>
                  <th className="text-left p-4 font-medium">Status</th>
                  <th className="text-left p-4 font-medium">Created</th>
                </tr>
              </thead>
              <tbody>
                {farms?.map((farm) => (
                  <tr key={farm.id} className="border-b hover:bg-muted/30">
                    <td className="p-4 font-medium">{farm.name}</td>
                    <td className="p-4 text-muted-foreground">
                      {farm.village}, {farm.district}, {farm.state}
                    </td>
                    <td className="p-4">{formatNumber(farm.area_hectares)} ha</td>
                    <td className="p-4"><StatusBadge status={farm.status} /></td>
                    <td className="p-4 text-muted-foreground">{formatDate(farm.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
