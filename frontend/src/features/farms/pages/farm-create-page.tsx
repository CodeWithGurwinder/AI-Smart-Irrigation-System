import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import type { GeoJSONPolygon } from '@/types'
import { useCreateFarm } from '@/hooks/use-farms'
import { PageHeader } from '@/components/common/page-header'
import { FarmMap } from '@/components/maps/farm-map'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from '@/hooks/use-toast'

const INDIAN_STATES = [
  'Punjab', 'Haryana', 'Uttar Pradesh', 'Rajasthan', 'Maharashtra',
  'Gujarat', 'Madhya Pradesh', 'Karnataka', 'Andhra Pradesh', 'Telangana',
]

export function FarmCreatePage() {
  const navigate = useNavigate()
  const createFarm = useCreateFarm()
  const [loading, setLoading] = useState(false)
  const [boundary, setBoundary] = useState<GeoJSONPolygon | null>(null)
  const [form, setForm] = useState({
    name: '',
    description: '',
    state: 'Punjab',
    district: '',
    village: '',
    area_hectares: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!boundary) {
      toast({ title: 'Please draw a farm boundary on the map', variant: 'destructive' })
      return
    }

    setLoading(true)
    try {
      if (import.meta.env.VITE_USE_MOCK !== 'false') {
        await new Promise((r) => setTimeout(r, 1000))
        toast({ title: 'Farm created successfully', variant: 'success' })
        navigate('/farms')
      } else {
        await createFarm.mutateAsync({
          ...form,
          area_hectares: parseFloat(form.area_hectares) || 0,
          boundary,
          status: 'active',
        })
        toast({ title: 'Farm created successfully', variant: 'success' })
        navigate('/farms')
      }
    } catch {
      toast({ title: 'Failed to create farm', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Create Farm"
        description="Draw your farm boundary on the map and fill in the details"
      />

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Farm Boundary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Use the drawing tools on the map to define your farm boundary polygon.
            </p>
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
            <CardHeader>
              <CardTitle className="text-lg">Farm Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Farm Name *</Label>
                <Input
                  id="name"
                  placeholder="Green Valley Farm"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of the farm..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>State *</Label>
                  <Select value={form.state} onValueChange={(v) => setForm({ ...form, state: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {INDIAN_STATES.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="district">District *</Label>
                  <Input
                    id="district"
                    placeholder="Ludhiana"
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="village">Village *</Label>
                  <Input
                    id="village"
                    placeholder="Doraha"
                    value={form.village}
                    onChange={(e) => setForm({ ...form, village: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="area">Area (hectares)</Label>
                  <Input
                    id="area"
                    type="number"
                    step="0.1"
                    placeholder="12.5"
                    value={form.area_hectares}
                    onChange={(e) => setForm({ ...form, area_hectares: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button type="button" variant="outline" className="flex-1" onClick={() => navigate('/farms')}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Farm
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
