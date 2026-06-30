import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Droplets, Clock, Calculator, CheckCircle, XCircle } from 'lucide-react'
import { useFarms } from '@/hooks/use-farms'
import { useIrrigation, useWaterBalance, useCalculateIrrigation } from '@/hooks/use-data'
import { PageHeader } from '@/components/common/page-header'
import { LoadingPage } from '@/components/common/loading-page'
import { PriorityBadge, IrrigationStatusBadge } from '@/components/common/status-badge'
import { BarChartComponent } from '@/components/charts/chart-components'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from '@/hooks/use-toast'
import { formatDateTime, formatNumber } from '@/lib/utils'

export function IrrigationPage() {
  const [searchParams] = useSearchParams()
  const { data: farms, isLoading } = useFarms()
  const [selectedFarm, setSelectedFarm] = useState(searchParams.get('farm') ?? 'farm-001')
  const { data: recommendations } = useIrrigation(selectedFarm)
  const { data: waterBalance } = useWaterBalance(selectedFarm)
  const calculateMutation = useCalculateIrrigation()
  const [calculating, setCalculating] = useState(false)

  const latest = recommendations?.[0]

  const handleCalculate = async () => {
    setCalculating(true)
    try {
      if (import.meta.env.VITE_USE_MOCK !== 'false') {
        await new Promise((r) => setTimeout(r, 1500))
      } else {
        await calculateMutation.mutateAsync(selectedFarm)
      }
      toast({ title: 'Irrigation advisory calculated', variant: 'success' })
    } catch {
      toast({ title: 'Calculation failed', variant: 'destructive' })
    } finally {
      setCalculating(false)
    }
  }

  if (isLoading) return <LoadingPage />

  return (
    <div>
      <PageHeader
        title="Smart Irrigation Advisory"
        description="AI-powered water requirement estimation and scheduling"
      >
        <Select value={selectedFarm} onValueChange={setSelectedFarm}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {farms?.map((f) => (
              <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={handleCalculate} disabled={calculating}>
          <Calculator className="h-4 w-4" />
          Calculate
        </Button>
      </PageHeader>

      {latest && (
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground">Latest Recommendation</p>
                <h2 className="text-2xl font-bold mt-1">
                  {formatNumber(latest.recommended_volume_liters, 0)} Liters
                </h2>
              </div>
              <PriorityBadge priority={latest.priority} />
            </div>

            <div className="grid gap-4 sm:grid-cols-3 mb-4">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Start Time</p>
                  <p className="font-medium text-sm">{formatDateTime(latest.recommended_start_time)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Droplets className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Duration</p>
                  <p className="font-medium text-sm">{latest.recommended_duration_minutes} minutes</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Water Balance</p>
                  <p className="font-medium text-sm">{latest.water_balance_mm} mm</p>
                </div>
              </div>
            </div>

            <p className="text-sm text-muted-foreground bg-background/50 rounded-lg p-3">
              {latest.reasoning}
            </p>

            <div className="flex gap-2 mt-4">
              <Button size="sm" variant="default">
                <CheckCircle className="h-4 w-4" /> Mark Applied
              </Button>
              <Button size="sm" variant="outline">
                <XCircle className="h-4 w-4" /> Dismiss
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Water Balance (14 days)</CardTitle>
          </CardHeader>
          <CardContent>
            {waterBalance && (
              <BarChartComponent
                labels={waterBalance.map((w) => w.date.slice(5))}
                datasets={[
                  { label: 'ET₀', data: waterBalance.map((w) => w.et0), color: 'rgb(239, 68, 68)' },
                  { label: 'Rainfall', data: waterBalance.map((w) => w.rainfall), color: 'rgb(59, 130, 246)' },
                  { label: 'Irrigation', data: waterBalance.map((w) => w.irrigation), color: 'rgb(22, 163, 74)' },
                ]}
                height={300}
                stacked
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recommendation History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recommendations?.map((rec) => (
              <div key={rec.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="font-medium text-sm">
                    {formatNumber(rec.recommended_volume_liters, 0)}L · {rec.recommended_duration_minutes}min
                  </p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(rec.created_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <PriorityBadge priority={rec.priority} />
                  <IrrigationStatusBadge status={rec.status} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
