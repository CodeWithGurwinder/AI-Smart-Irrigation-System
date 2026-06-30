import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import type { GeoJSONPolygon } from '@/types'
import { useFarm } from '@/hooks/use-farms'
import { PageHeader } from '@/components/common/page-header'
import { LoadingPage } from '@/components/common/loading-page'
import { FarmMap } from '@/components/maps/farm-map'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/hooks/use-toast'

export function FarmEditPage() {
  const { farmId } = useParams<{ farmId: string }>()
  const navigate = useNavigate()
  const { data: farm, isLoading } = useFarm(farmId)
  const [loading, setLoading] = useState(false)
  const [boundary, setBoundary] = useState<GeoJSONPolygon | null>(null)
  const [form, setForm] = useState({
    name: '',
    description: '',
    district: '',
    village: '',
    area_hectares: '',
  })

  useEffect(() => {
    if (farm) {
      setForm({
        name: farm.name,
        description: farm.description ?? '',
        district: farm.district,
        village: farm.village,
        area_hectares: String(farm.area_hectares),
      })
      setBoundary(farm.boundary)
    }
  }, [farm])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await new Promise((r) => setTimeout(r, 800))
      toast({ title: 'Farm updated successfully', variant: 'success' })
      navigate(`/farms/${farmId}`)
    } catch {
      toast({ title: 'Failed to update farm', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  if (isLoading) return <LoadingPage />

  return (
    <div>
      <PageHeader title="Edit Farm" description={`Update details for ${farm?.name}`} />

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Farm Boundary</CardTitle>
          </CardHeader>
          <CardContent>
            <FarmMap
              editable
              boundary={boundary}
              onBoundaryChange={setBoundary}
              height="450px"
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Farm Name</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="district">District</Label>
                  <Input
                    id="district"
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="village">Village</Label>
                  <Input
                    id="village"
                    value={form.village}
                    onChange={(e) => setForm({ ...form, village: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="area">Area (hectares)</Label>
                <Input
                  id="area"
                  type="number"
                  step="0.1"
                  value={form.area_hectares}
                  onChange={(e) => setForm({ ...form, area_hectares: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button type="button" variant="outline" className="flex-1" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
