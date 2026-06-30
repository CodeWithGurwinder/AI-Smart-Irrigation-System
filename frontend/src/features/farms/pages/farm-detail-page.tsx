import { useParams, useNavigate, Link } from 'react-router-dom'
import { Pencil, Satellite, Droplets, CloudSun, BarChart3 } from 'lucide-react'
import { useFarm } from '@/hooks/use-farms'
import { usePredictions, useSatelliteImages } from '@/hooks/use-data'
import { DEMO_CROP_TYPES, DEMO_FARM_CROPS } from '@/lib/mock-data'
import { PageHeader } from '@/components/common/page-header'
import { LoadingPage } from '@/components/common/loading-page'
import { ErrorState } from '@/components/common/error-state'
import { StatusBadge } from '@/components/common/status-badge'
import { StressBadge } from '@/components/common/stress-badge'
import { FarmMap } from '@/components/maps/farm-map'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatDate, formatNumber, capitalize } from '@/lib/utils'

export function FarmDetailPage() {
  const { farmId } = useParams<{ farmId: string }>()
  const navigate = useNavigate()
  const { data: farm, isLoading, error, refetch } = useFarm(farmId)
  const { data: predictions } = usePredictions(farmId)
  const { data: images } = useSatelliteImages(farmId)

  if (isLoading) return <LoadingPage />
  if (error || !farm) {
    return <ErrorState message="Farm not found" onRetry={() => refetch()} />
  }

  const crops = DEMO_FARM_CROPS.filter((c) => c.farm_id === farm.id)
  const stressPrediction = predictions?.find((p) => p.prediction_type === 'moisture_stress')
  const cropPrediction = predictions?.find((p) => p.prediction_type === 'crop_class')

  return (
    <div>
      <PageHeader title={farm.name} description={farm.description ?? undefined}>
        <Button variant="outline" onClick={() => navigate(`/farms/${farm.id}/edit`)}>
          <Pencil className="h-4 w-4" /> Edit
        </Button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3 mb-6">
        <Card className="lg:col-span-2">
          <CardContent className="p-0">
            <FarmMap
              boundary={farm.boundary}
              center={
                farm.centroid
                  ? [farm.centroid.coordinates[1], farm.centroid.coordinates[0]]
                  : undefined
              }
              height="350px"
            />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Farm Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={farm.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Area</span>
                <span className="font-medium">{formatNumber(farm.area_hectares)} ha</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Location</span>
                <span className="font-medium text-right">{farm.village}, {farm.district}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">State</span>
                <span className="font-medium">{farm.state}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created</span>
                <span className="font-medium">{formatDate(farm.created_at)}</span>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-2">
            <Link to={`/satellite?farm=${farm.id}`}>
              <Button variant="outline" className="w-full h-auto py-3 flex-col gap-1">
                <Satellite className="h-4 w-4" />
                <span className="text-xs">Satellite</span>
              </Button>
            </Link>
            <Link to={`/irrigation?farm=${farm.id}`}>
              <Button variant="outline" className="w-full h-auto py-3 flex-col gap-1">
                <Droplets className="h-4 w-4" />
                <span className="text-xs">Irrigation</span>
              </Button>
            </Link>
            <Link to={`/weather?farm=${farm.id}`}>
              <Button variant="outline" className="w-full h-auto py-3 flex-col gap-1">
                <CloudSun className="h-4 w-4" />
                <span className="text-xs">Weather</span>
              </Button>
            </Link>
            <Link to={`/analytics?farm=${farm.id}`}>
              <Button variant="outline" className="w-full h-auto py-3 flex-col gap-1">
                <BarChart3 className="h-4 w-4" />
                <span className="text-xs">Analytics</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <Tabs defaultValue="crops">
        <TabsList>
          <TabsTrigger value="crops">Crops</TabsTrigger>
          <TabsTrigger value="predictions">AI Predictions</TabsTrigger>
          <TabsTrigger value="satellite">Satellite Images</TabsTrigger>
        </TabsList>

        <TabsContent value="crops" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {crops.map((crop) => {
              const cropType = DEMO_CROP_TYPES.find((t) => t.id === crop.crop_type_id)
              return (
              <Card key={crop.id}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium capitalize">
                      {cropType?.name ?? 'Unknown Crop'}
                    </span>
                    <Badge variant="secondary">{capitalize(crop.current_growth_stage)}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground grid grid-cols-2 gap-2">
                    <span>Planted: {formatDate(crop.planting_date)}</span>
                    <span>Harvest: {formatDate(crop.expected_harvest_date)}</span>
                    <span>Area: {formatNumber(crop.area_hectares)} ha</span>
                  </div>
                </CardContent>
              </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="predictions" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cropPrediction && (
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">Crop Class</p>
                  <p className="text-xl font-bold capitalize mt-1">{cropPrediction.predicted_class}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {(cropPrediction.confidence_score * 100).toFixed(0)}% confidence
                  </p>
                </CardContent>
              </Card>
            )}
            {stressPrediction && (
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">Moisture Stress</p>
                  <div className="mt-2">
                    <StressBadge level={stressPrediction.predicted_class as 'low'} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {(stressPrediction.confidence_score * 100).toFixed(0)}% confidence
                  </p>
                </CardContent>
              </Card>
            )}
            {predictions?.filter((p) => p.prediction_type === 'growth_stage').map((p) => (
              <Card key={p.id}>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">Growth Stage</p>
                  <p className="text-xl font-bold capitalize mt-1">{p.predicted_class}</p>
                </CardContent>
              </Card>
            ))}
            {predictions?.filter((p) => p.prediction_type === 'yield').map((p) => (
              <Card key={p.id}>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">Yield Estimate</p>
                  <p className="text-xl font-bold mt-1">{p.predicted_class}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="satellite" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {images?.map((img) => (
              <Card key={img.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium capitalize">{img.source}</span>
                    <JobStatusBadge status={img.processing_status} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(img.acquisition_date)} · Cloud: {img.cloud_cover_percent}%
                  </p>
                  {img.indices && (
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {img.indices.map((idx) => (
                        <Badge key={idx.id} variant="outline">
                          {idx.index_type.toUpperCase()}: {idx.mean_value.toFixed(2)}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function JobStatusBadge({ status }: { status: string }) {
  return <StatusBadge status={status} />
}
