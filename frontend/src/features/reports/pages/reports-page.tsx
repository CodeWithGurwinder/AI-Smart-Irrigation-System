import { useState } from 'react'
import { FileText, Download, Plus, Loader2 } from 'lucide-react'
import { useFarms } from '@/hooks/use-farms'
import { useReports, useGenerateReport } from '@/hooks/use-data'
import { PageHeader } from '@/components/common/page-header'
import { LoadingPage } from '@/components/common/loading-page'
import { EmptyState } from '@/components/common/empty-state'
import { JobStatusBadge } from '@/components/common/status-badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from '@/hooks/use-toast'
import { formatDate, capitalize } from '@/lib/utils'
import type { ReportFormat, ReportType } from '@/types'

export function ReportsPage() {
  const { data: farms } = useFarms()
  const { data: reports, isLoading } = useReports()
  const generateReport = useGenerateReport()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [form, setForm] = useState({
    farm_id: 'farm-001',
    format: 'pdf' as ReportFormat,
    report_type: 'farm_summary' as ReportType,
  })

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      if (import.meta.env.VITE_USE_MOCK !== 'false') {
        await new Promise((r) => setTimeout(r, 2000))
      } else {
        await generateReport.mutateAsync(form)
      }
      toast({ title: 'Report generated successfully', variant: 'success' })
      setDialogOpen(false)
    } catch {
      toast({ title: 'Report generation failed', variant: 'destructive' })
    } finally {
      setGenerating(false)
    }
  }

  if (isLoading) return <LoadingPage />

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Generate and download farm analytics reports"
        action={{ label: 'Generate Report', onClick: () => setDialogOpen(true), icon: Plus }}
      />

      {!reports?.length ? (
        <EmptyState
          icon={FileText}
          title="No reports yet"
          description="Generate your first report to export farm data, satellite analytics, or irrigation summaries."
          action={{ label: 'Generate Report', onClick: () => setDialogOpen(true) }}
        />
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <Card key={report.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium capitalize">
                      {report.report_type.replace(/_/g, ' ')} Report
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(report.created_at)} · {report.format.toUpperCase()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <JobStatusBadge status={report.status} />
                  {report.status === 'completed' && (
                    <Button size="sm" variant="outline">
                      <Download className="h-4 w-4" /> Download
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Report</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Farm</Label>
              <Select value={form.farm_id} onValueChange={(v) => setForm({ ...form, farm_id: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {farms?.map((f) => (
                    <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Report Type</Label>
              <Select
                value={form.report_type}
                onValueChange={(v) => setForm({ ...form, report_type: v as ReportType })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(['farm_summary', 'satellite', 'irrigation', 'yield'] as ReportType[]).map((t) => (
                    <SelectItem key={t} value={t}>{capitalize(t)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Format</Label>
              <div className="flex gap-2">
                {(['pdf', 'csv', 'excel'] as ReportFormat[]).map((f) => (
                  <Badge
                    key={f}
                    variant={form.format === f ? 'default' : 'outline'}
                    className="cursor-pointer px-4 py-2"
                    onClick={() => setForm({ ...form, format: f })}
                  >
                    {f.toUpperCase()}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleGenerate} disabled={generating}>
              {generating && <Loader2 className="h-4 w-4 animate-spin" />}
              Generate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
