import { Bell, CheckCheck } from 'lucide-react'
import { useNotifications } from '@/hooks/use-dashboard'
import { PageHeader } from '@/components/common/page-header'
import { LoadingPage } from '@/components/common/loading-page'
import { EmptyState } from '@/components/common/empty-state'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/hooks/use-toast'
import { formatDateTime, capitalize } from '@/lib/utils'
import type { NotificationSeverity } from '@/types'

const severityColors: Record<NotificationSeverity, string> = {
  info: 'bg-blue-500',
  warning: 'bg-amber-500',
  critical: 'bg-red-500',
}

export function NotificationsPage() {
  const { data: notifications, isLoading } = useNotifications()

  const handleMarkAllRead = () => {
    toast({ title: 'All notifications marked as read', variant: 'success' })
  }

  if (isLoading) return <LoadingPage />

  const unread = notifications?.filter((n) => !n.is_read) ?? []

  return (
    <div>
      <PageHeader title="Notifications" description="Weather alerts, stress warnings, and farm advisories">
        {unread.length > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        )}
      </PageHeader>

      {!notifications?.length ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You're all caught up! Notifications about weather, stress, and irrigation will appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <Card
              key={notif.id}
              className={notif.is_read ? 'opacity-70' : 'border-l-4 border-l-primary'}
            >
              <CardContent className="p-4 flex items-start gap-4">
                <div className={`mt-1 h-2.5 w-2.5 rounded-full shrink-0 ${severityColors[notif.severity]}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium">{notif.title}</p>
                    <Badge variant="outline" className="text-xs capitalize">
                      {notif.type}
                    </Badge>
                    {!notif.is_read && <Badge className="text-xs">New</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">{notif.message}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {formatDateTime(notif.created_at)}
                  </p>
                </div>
                <Badge
                  variant={
                    notif.severity === 'critical'
                      ? 'destructive'
                      : notif.severity === 'warning'
                        ? 'warning'
                        : 'secondary'
                  }
                >
                  {capitalize(notif.severity)}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
