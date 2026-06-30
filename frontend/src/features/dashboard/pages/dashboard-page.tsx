import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import {
  Tractor,
  MapPin,
  Activity,
  AlertTriangle,
  Droplets,
  Satellite,
  ArrowRight,
} from 'lucide-react'
import { useAuth } from '@/stores/auth-context'
import {
  useDashboardSummary,
  useHealthOverview,
  useDashboardAlerts,
} from '@/hooks/use-dashboard'
import { useSatelliteTimeline } from '@/hooks/use-data'
import { PageHeader } from '@/components/common/page-header'
import { StatCard } from '@/components/common/stat-card'
import { HealthScoreBar, StressBadge } from '@/components/common/stress-badge'
import { LoadingPage } from '@/components/common/loading-page'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LineChartComponent } from '@/components/charts/chart-components'
import { formatDate, capitalize } from '@/lib/utils'

export function DashboardPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { data: summary, isLoading } = useDashboardSummary()
  const { data: health } = useHealthOverview()
  const { data: alerts } = useDashboardAlerts()
  const { data: timeline } = useSatelliteTimeline('farm-001')

  if (isLoading) return <LoadingPage />

  return (
    <div>
      <PageHeader
        title={`${t('dashboard.welcome')}, ${user?.full_name?.split(' ')[0] ?? 'Farmer'}`}
        description="Here's an overview of your farm operations"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          title={t('dashboard.totalFarms')}
          value={summary?.total_farms ?? 0}
          icon={Tractor}
        />
        <StatCard
          title={t('dashboard.totalArea')}
          value={`${summary?.total_area_hectares ?? 0} ha`}
          icon={MapPin}
        />
        <StatCard
          title={t('dashboard.healthScore')}
          value={`${summary?.average_health_score ?? 0}%`}
          icon={Activity}
          trend={{ value: 5.2, label: 'vs last month' }}
        />
        <StatCard
          title={t('dashboard.stressAlerts')}
          value={summary?.stress_alerts ?? 0}
          icon={AlertTriangle}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">NDVI Trend (12 months)</CardTitle>
            <Link to="/satellite">
              <Button variant="ghost" size="sm">
                View Satellite <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {timeline && (
              <LineChartComponent
                labels={timeline.map((t) => formatDate(t.date, { month: 'short', day: 'numeric' }))}
                datasets={[
                  { label: 'NDVI', data: timeline.map((t) => t.ndvi) },
                  { label: 'Stress Index', data: timeline.map((t) => t.stress) },
                ]}
                yAxisLabel="Index Value"
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Active Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {alerts?.slice(0, 4).map((alert) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
              >
                <div
                  className={`mt-0.5 h-2 w-2 rounded-full shrink-0 ${
                    alert.severity === 'critical'
                      ? 'bg-red-500'
                      : alert.severity === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-blue-500'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{alert.title}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{alert.message}</p>
                </div>
              </motion.div>
            ))}
            <Link to="/notifications">
              <Button variant="outline" size="sm" className="w-full">
                View All Notifications
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Farm Health Overview</CardTitle>
            <Link to="/analytics">
              <Button variant="ghost" size="sm">Analytics</Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {health?.map((farm) => (
              <div key={farm.farm_id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{farm.farm_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {capitalize(farm.crop_type)} · {capitalize(farm.growth_stage)}
                    </p>
                  </div>
                  <StressBadge level={farm.stress_level} />
                </div>
                <HealthScoreBar score={farm.health_score} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {[
              { to: '/farms/new', icon: Tractor, label: 'Add Farm', desc: 'Register a new field' },
              { to: '/satellite', icon: Satellite, label: 'Run Analysis', desc: 'Process satellite data' },
              { to: '/irrigation', icon: Droplets, label: 'Irrigation', desc: 'View recommendations' },
              { to: '/reports', icon: Activity, label: 'Generate Report', desc: 'Export farm data' },
            ].map((action) => (
              <Link key={action.to} to={action.to}>
                <div className="flex items-center gap-3 p-4 rounded-lg border hover:bg-accent transition-colors cursor-pointer">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <action.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{action.label}</p>
                    <p className="text-xs text-muted-foreground">{action.desc}</p>
                  </div>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      {summary && summary.pending_irrigation > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6"
        >
          <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30">
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Droplets className="h-5 w-5 text-amber-600" />
                <div>
                  <p className="font-medium">Irrigation Advisory Pending</p>
                  <p className="text-sm text-muted-foreground">
                    {summary.pending_irrigation} farm(s) need irrigation attention
                  </p>
                </div>
              </div>
              <Link to="/irrigation">
                <Button size="sm">View Advisory</Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  )
}
