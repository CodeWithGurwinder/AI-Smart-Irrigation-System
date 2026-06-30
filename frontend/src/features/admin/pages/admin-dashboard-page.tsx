import { Users, Tractor, Satellite, BarChart3, FileText, Activity } from 'lucide-react'
import { useAdminAnalytics } from '@/hooks/use-data'
import { PageHeader } from '@/components/common/page-header'
import { StatCard } from '@/components/common/stat-card'
import { LoadingPage } from '@/components/common/loading-page'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChartComponent } from '@/components/charts/chart-components'

export function AdminDashboardPage() {
  const { data: analytics, isLoading } = useAdminAnalytics()

  if (isLoading) return <LoadingPage />

  return (
    <div>
      <PageHeader
        title="Admin Dashboard"
        description="Platform-wide analytics and system overview"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard title="Total Users" value={analytics?.total_users ?? 0} icon={Users} />
        <StatCard title="Active Users" value={analytics?.active_users ?? 0} icon={Users} />
        <StatCard title="Total Farms" value={analytics?.total_farms ?? 0} icon={Tractor} />
        <StatCard title="Predictions" value={analytics?.total_predictions ?? 0} icon={BarChart3} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard title="Satellite Images" value={analytics?.satellite_images_processed ?? 0} icon={Satellite} />
        <StatCard title="Reports Generated" value={analytics?.reports_generated ?? 0} icon={FileText} />
        <StatCard title="Jobs Completed" value={analytics?.jobs_completed ?? 0} icon={Activity} />
        <StatCard
          title="Jobs Failed"
          value={analytics?.jobs_failed ?? 0}
          icon={Activity}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Job Processing Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <BarChartComponent
            labels={['Satellite', 'Reports', 'Predictions', 'Completed', 'Failed']}
            datasets={[
              {
                label: 'Count',
                data: [
                  analytics?.satellite_images_processed ?? 0,
                  analytics?.reports_generated ?? 0,
                  analytics?.total_predictions ?? 0,
                  analytics?.jobs_completed ?? 0,
                  analytics?.jobs_failed ?? 0,
                ],
              },
            ]}
            height={300}
          />
        </CardContent>
      </Card>
    </div>
  )
}
