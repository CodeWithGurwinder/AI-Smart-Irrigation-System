import { DEMO_PREDICTIONS } from '@/lib/mock-data'
import { PageHeader } from '@/components/common/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'

export function AdminPredictionsPage() {
  return (
    <div>
      <PageHeader title="AI Predictions" description="All model predictions across the platform" />

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">Type</th>
                  <th className="text-left p-4 font-medium">Result</th>
                  <th className="text-left p-4 font-medium">Confidence</th>
                  <th className="text-left p-4 font-medium">Model</th>
                  <th className="text-left p-4 font-medium">Farm</th>
                  <th className="text-left p-4 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {DEMO_PREDICTIONS.map((pred) => (
                  <tr key={pred.id} className="border-b hover:bg-muted/30">
                    <td className="p-4 capitalize">{pred.prediction_type.replace(/_/g, ' ')}</td>
                    <td className="p-4 font-medium capitalize">{pred.predicted_class}</td>
                    <td className="p-4">
                      <Badge variant="secondary">{(pred.confidence_score * 100).toFixed(0)}%</Badge>
                    </td>
                    <td className="p-4 text-muted-foreground">v{pred.model_version}</td>
                    <td className="p-4 text-muted-foreground">{pred.farm_id}</td>
                    <td className="p-4 text-muted-foreground">{formatDate(pred.predicted_at)}</td>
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
