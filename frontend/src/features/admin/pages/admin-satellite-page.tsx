import { DEMO_SATELLITE_IMAGES } from '@/lib/mock-data'
import { PageHeader } from '@/components/common/page-header'
import { JobStatusBadge } from '@/components/common/status-badge'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'

export function AdminSatellitePage() {
  const images = DEMO_SATELLITE_IMAGES

  return (
    <div>
      <PageHeader title="Satellite Images" description="All processed satellite imagery across the platform" />

      <div className="space-y-3">
        {images.map((img) => (
          <Card key={img.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium capitalize">{img.source}</p>
                  <Badge variant="outline">Farm: {img.farm_id}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {formatDate(img.acquisition_date)} · Cloud: {img.cloud_cover_percent}% ·{' '}
                  {img.indices?.length ?? 0} indices
                </p>
              </div>
              <JobStatusBadge status={img.processing_status} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
