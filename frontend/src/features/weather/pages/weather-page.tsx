import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CloudSun, Thermometer, Droplets, Wind, CloudRain } from 'lucide-react'
import { useFarms } from '@/hooks/use-farms'
import { useWeather, useForecast } from '@/hooks/use-data'
import { PageHeader } from '@/components/common/page-header'
import { LoadingPage } from '@/components/common/loading-page'
import { StatCard } from '@/components/common/stat-card'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatNumber } from '@/lib/utils'

export function WeatherPage() {
  const [searchParams] = useSearchParams()
  const { data: farms, isLoading } = useFarms()
  const [selectedFarm, setSelectedFarm] = useState(searchParams.get('farm') ?? 'farm-001')
  const { data: current } = useWeather(selectedFarm)
  const { data: forecast } = useForecast(selectedFarm)

  if (isLoading) return <LoadingPage />

  return (
    <div>
      <PageHeader
        title="Weather & Forecast"
        description="Real-time conditions and 7-day weather forecast for your farms"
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
          title="Temperature"
          value={current ? `${formatNumber(current.temperature_c)}°C` : '—'}
          icon={Thermometer}
        />
        <StatCard
          title="Humidity"
          value={current ? `${current.humidity_percent}%` : '—'}
          icon={CloudSun}
        />
        <StatCard
          title="Rainfall Today"
          value={current ? `${current.rainfall_mm} mm` : '—'}
          icon={CloudRain}
        />
        <StatCard
          title="Wind Speed"
          value={current ? `${current.wind_speed_kmh} km/h` : '—'}
          icon={Wind}
        />
      </div>

      {current && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Evapotranspiration (ET₀)</p>
                <p className="text-3xl font-bold">{current.et0_mm} mm/day</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Data Source</p>
                <Badge variant="secondary">{current.data_source}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">7-Day Forecast</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {forecast?.map((day) => (
              <div
                key={day.date}
                className="flex flex-col items-center p-4 rounded-xl border bg-card hover:bg-accent/50 transition-colors"
              >
                <p className="text-sm font-medium">
                  {new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                </p>
                <p className="text-xs text-muted-foreground mb-3">
                  {new Date(day.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </p>
                <CloudSun className="h-8 w-8 text-amber-500 mb-2" />
                <p className="text-sm font-bold">
                  {formatNumber(day.temp_max, 0)}° / {formatNumber(day.temp_min, 0)}°
                </p>
                <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                  <Droplets className="h-3 w-3" />
                  {day.rainfall_mm > 0 ? `${formatNumber(day.rainfall_mm, 1)}mm` : 'Dry'}
                </div>
                <Badge variant="outline" className="mt-2 text-xs">
                  {day.rain_probability.toFixed(0)}% rain
                </Badge>
                <p className="text-xs text-muted-foreground mt-1">{day.condition}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
