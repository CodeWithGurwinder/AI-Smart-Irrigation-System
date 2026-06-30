import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Satellite, Play, Loader2 } from 'lucide-react'
import { useFarms } from '@/hooks/use-farms'
import { useSatelliteImages, useSatelliteTimeline, useAnalyzeSatellite } from '@/hooks/use-data'
import { PageHeader } from '@/components/common/page-header'
import { LoadingPage } from '@/components/common/loading-page'
import { JobStatusBadge } from '@/components/common/status-badge'
import { FarmMap } from '@/components/maps/farm-map'
import { LineChartComponent } from '@/components/charts/chart-components'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/hooks/use-toast'
import { formatDate } from '@/lib/utils'

const INDEX_INFO = [
  { key: 'ndvi', name: 'NDVI', desc: 'Normalized Difference Vegetation Index' },
  { key: 'evi', name: 'EVI', desc: 'Enhanced Vegetation Index' },
  { key: 'ndwi', name: 'NDWI', desc: 'Normalized Difference Water Index' },
  { key: 'savi', name: 'SAVI', desc: 'Soil Adjusted Vegetation Index' },
  { key: 'gndvi', name: 'GNDVI', desc: 'Green NDVI' },
  { key: 'red_edge', name: 'Red Edge', desc: 'Red Edge Chlorophyll Index' },
]

export function SatellitePage() {
  const [searchParams] = useSearchParams()
  const { data: farms, isLoading: farmsLoading } = useFarms()
  const [selectedFarm, setSelectedFarm] = useState(searchParams.get('farm') ?? 'farm-001')
  const [analyzing, setAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const { data: images } = useSatelliteImages(selectedFarm)
  const { data: timeline } = useSatelliteTimeline(selectedFarm)
  const analyzeMutation = useAnalyzeSatellite()

  const farm = farms?.find((f) => f.id === selectedFarm)
  const latestImage = images?.[0]

  const handleAnalyze = async () => {
    setAnalyzing(true)
    setProgress(0)
    const interval = setInterval(() => {
      setProgress((p) => Math.min(p + 10, 90))
    }, 500)

    try {
      if (import.meta.env.VITE_USE_MOCK !== 'false') {
        await new Promise((r) => setTimeout(r, 3000))
      } else {
        await analyzeMutation.mutateAsync(selectedFarm)
      }
      setProgress(100)
      toast({ title: 'Satellite analysis complete', variant: 'success' })
    } catch {
      toast({ title: 'Analysis failed', variant: 'destructive' })
    } finally {
      clearInterval(interval)
      setAnalyzing(false)
      setProgress(0)
    }
  }

  if (farmsLoading) return <LoadingPage />

  return (
    <div>
      <PageHeader
        title="Satellite Analytics"
        description="Sentinel-1 & Sentinel-2 imagery with spectral index computation"
      >
        <Select value={selectedFarm} onValueChange={setSelectedFarm}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Select farm" />
          </SelectTrigger>
          <SelectContent>
            {farms?.map((f) => (
              <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={handleAnalyze} disabled={analyzing}>
          {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          Run Analysis
        </Button>
      </PageHeader>

      {analyzing && (
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-2">
              <Satellite className="h-5 w-5 text-primary animate-pulse" />
              <span className="font-medium">Processing Sentinel-2 imagery...</span>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">
              Fetching bands, computing indices, running AI models
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3 mb-6">
        <Card className="lg:col-span-2">
          <CardContent className="p-0">
            <FarmMap
              boundary={farm?.boundary}
              center={
                farm?.centroid
                  ? [farm.centroid.coordinates[1], farm.centroid.coordinates[0]]
                  : undefined
              }
              height="400px"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Latest Acquisition</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {latestImage ? (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Source</span>
                  <span className="font-medium capitalize">{latestImage.source}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Date</span>
                  <span className="font-medium">{formatDate(latestImage.acquisition_date)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Cloud Cover</span>
                  <span className="font-medium">{latestImage.cloud_cover_percent}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <JobStatusBadge status={latestImage.processing_status} />
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No satellite images yet. Run an analysis.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="indices">
        <TabsList>
          <TabsTrigger value="indices">Spectral Indices</TabsTrigger>
          <TabsTrigger value="timeline">NDVI Timeline</TabsTrigger>
          <TabsTrigger value="history">Image History</TabsTrigger>
        </TabsList>

        <TabsContent value="indices" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INDEX_INFO.map((idx) => {
              const value = latestImage?.indices?.find((i) => i.index_type === idx.key)
              return (
                <Card key={idx.key}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold">{idx.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{idx.desc}</p>
                      </div>
                      <Badge variant="outline" className="text-lg font-bold px-3">
                        {value ? value.mean_value.toFixed(3) : '—'}
                      </Badge>
                    </div>
                    {value && (
                      <div className="flex gap-3 mt-3 text-xs text-muted-foreground">
                        <span>Min: {value.min_value.toFixed(2)}</span>
                        <span>Max: {value.max_value.toFixed(2)}</span>
                        <span>σ: {value.std_dev.toFixed(2)}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="timeline" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              {timeline && (
                <LineChartComponent
                  labels={timeline.map((t) => formatDate(t.date, { month: 'short' }))}
                  datasets={[
                    { label: 'NDVI', data: timeline.map((t) => t.ndvi), color: 'rgb(22, 163, 74)' },
                    { label: 'Stress', data: timeline.map((t) => t.stress), color: 'rgb(239, 68, 68)' },
                  ]}
                  height={350}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <div className="space-y-3">
            {images?.map((img) => (
              <Card key={img.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium capitalize">{img.source} — {formatDate(img.acquisition_date)}</p>
                    <p className="text-sm text-muted-foreground">
                      Cloud: {img.cloud_cover_percent}% · {img.indices?.length ?? 0} indices computed
                    </p>
                  </div>
                  <JobStatusBadge status={img.processing_status} />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
