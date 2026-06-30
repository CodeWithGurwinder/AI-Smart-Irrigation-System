import { DEMO_REPORTS } from '@/lib/mock-data'
import { PageHeader } from '@/components/common/page-header'
import { JobStatusBadge } from '@/components/common/status-badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { formatDate, capitalize } from '@/lib/utils'

export function AdminReportsPage() {
  return (
    <div>
      <PageHeader title="Reports" description="All generated reports across the platform" />

      <div className="space-y-3">
        {DEMO_REPORTS.map((report) => (
          <Card key={report.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="font-medium capitalize">{capitalize(report.report_type)} Report</p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(report.created_at)} · {report.format.toUpperCase()} · User: {report.user_id}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <JobStatusBadge status={report.status} />
                {report.status === 'completed' && (
                  <Button size="sm" variant="outline">
                    <Download className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
