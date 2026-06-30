import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Brain, TrendingUp, Droplets, Sprout } from 'lucide-react'
import { useFarms } from '@/hooks/use-farms'
import { usePredictions, useSatelliteTimeline } from '@/hooks/use-data'
import { PageHeader } from '@/components/common/page-header'
import { LoadingPage } from '@/components/common/loading-page'
import { StressBadge, HealthScoreBar } from '@/components/common/stress-badge'
import { StatCard } from '@/components/common/stat-card'
import { LineChartComponent, DoughnutChartComponent, BarChartComponent } from '@/components/charts/chart-components'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { capitalize, formatDate } from '@/lib/utils'

export function AnalyticsPage() {
  const [searchParams] = useSearchParams()
  const { data: farms, isLoading } = useFarms()
  const [selectedFarm, setSelectedFarm] = useState(searchParams.get('farm') ?? 'farm-001')
  const { data: predictions } = usePredictions(selectedFarm)
  const { data: timeline } = useSatelliteTimeline(selectedFarm)

  if (isLoading) return <LoadingPage />

  const cropPred = predictions?.find((p) => p.prediction_type === 'crop_class')
  const stressPred = predictions?.find((p) => p.prediction_type === 'moisture_stress')
  const growthPred = predictions?.find((p) => p.prediction_type === 'growth_stage')
  const yieldPred = predictions?.find((p) => p.prediction_type === 'yield')

  const probLabels = cropPred ? Object.keys(cropPred.class_probabilities) : []
  const probValues = cropPred ? Object.values(cropPred.class_probabilities) : []

  return (
    <div>
      <PageHeader
        title="Analytics Dashboard"
        description="AI-powered crop classification, stress detection, and yield analytics"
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
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          title="Crop Classification"
          value={cropPred ? capitalize(cropPred.predicted_class) : '—'}
          subtitle={cropPred ? `${(cropPred.confidence_score * 100).toFixed(0)}% confidence` : undefined}
          icon={Sprout}
        />
        <StatCard
          title="Growth Stage"
          value={growthPred ? capitalize(growthPred.predicted_class) : '—'}
          icon={TrendingUp}
        />
        <StatCard
          title="Moisture Stress"
          value={stressPred ? capitalize(stressPred.predicted_class) : '—'}
          icon={Droplets}
        />
        <StatCard
          title="Yield Estimate"
          value={yieldPred?.predicted_class ?? '—'}
          icon={Brain}
        />
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="classification">Classification</TabsTrigger>
          <TabsTrigger value="stress">Stress Analysis</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Crop Classification Probabilities</CardTitle>
            </CardHeader>
            <CardContent>
              {probLabels.length > 0 ? (
                <DoughnutChartComponent labels={probLabels.map(capitalize)} data={probValues} />
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No prediction data</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Model Predictions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {predictions?.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium capitalize">
                      {p.prediction_type.replace(/_/g, ' ')}
                    </p>
                    <p className="text-lg font-bold capitalize">{p.predicted_class}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="secondary">v{p.model_version}</Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      {(p.confidence_score * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="classification" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              {probLabels.length > 0 ? (
                <BarChartComponent
                  labels={probLabels.map(capitalize)}
                  datasets={[{ label: 'Probability', data: probValues }]}
                  height={300}
                />
              ) : (
                <p className="text-center text-muted-foreground py-8">No classification data</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stress" className="mt-4">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Current Stress Level</CardTitle>
              </CardHeader>
              <CardContent>
                {stressPred && (
                  <div className="space-y-4">
                    <StressBadge level={stressPred.predicted_class as 'low'} />
                    <HealthScoreBar score={100 - stressPred.confidence_score * 30} />
                    <div className="space-y-2">
                      {Object.entries(stressPred.class_probabilities).map(([level, prob]) => (
                        <div key={level} className="flex items-center gap-3">
                          <span className="text-sm w-24 capitalize">{level.replace(/_/g, ' ')}</span>
                          <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full"
                              style={{ width: `${prob * 100}%` }}
                            />
                          </div>
                          <span className="text-sm w-12 text-right">{(prob * 100).toFixed(0)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">NDVI & Stress Trends</CardTitle>
            </CardHeader>
            <CardContent>
              {timeline && (
                <LineChartComponent
                  labels={timeline.map((t) => formatDate(t.date, { month: 'short' }))}
                  datasets={[
                    { label: 'NDVI', data: timeline.map((t) => t.ndvi) },
                    { label: 'Stress Index', data: timeline.map((t) => t.stress) },
                  ]}
                  height={350}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
