import { useActivityLogs } from '@/hooks/use-data'
import { PageHeader } from '@/components/common/page-header'
import { LoadingPage } from '@/components/common/loading-page'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDateTime } from '@/lib/utils'

export function AdminActivityPage() {
  const { data: logs, isLoading } = useActivityLogs()

  if (isLoading) return <LoadingPage />

  return (
    <div>
      <PageHeader title="Activity Logs" description="Audit trail of all platform actions" />

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">Timestamp</th>
                  <th className="text-left p-4 font-medium">User</th>
                  <th className="text-left p-4 font-medium">Action</th>
                  <th className="text-left p-4 font-medium">Resource</th>
                  <th className="text-left p-4 font-medium">IP</th>
                </tr>
              </thead>
              <tbody>
                {logs?.map((log) => (
                  <tr key={log.id} className="border-b hover:bg-muted/30">
                    <td className="p-4 text-muted-foreground whitespace-nowrap">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="p-4">
                      <p className="font-medium">{log.user?.full_name ?? log.user_id}</p>
                      <p className="text-xs text-muted-foreground">{log.user?.email}</p>
                    </td>
                    <td className="p-4">
                      <Badge variant="outline">{log.action}</Badge>
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {log.resource_type}/{log.resource_id.slice(0, 8)}
                    </td>
                    <td className="p-4 text-muted-foreground font-mono text-xs">{log.ip_address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
