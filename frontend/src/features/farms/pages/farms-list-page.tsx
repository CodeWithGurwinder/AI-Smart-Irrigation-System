import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Tractor, MapPin, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { useFarms, useDeleteFarm } from '@/hooks/use-farms'
import { PageHeader } from '@/components/common/page-header'
import { SearchInput } from '@/components/common/search-input'
import { EmptyState } from '@/components/common/empty-state'
import { LoadingPage } from '@/components/common/loading-page'
import { StatusBadge } from '@/components/common/status-badge'
import { MapPreview } from '@/components/maps/farm-map'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from '@/hooks/use-toast'
import { formatNumber } from '@/lib/utils'

export function FarmsListPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const { data: farms, isLoading } = useFarms({ q: search })
  const deleteFarm = useDeleteFarm()

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      if (import.meta.env.VITE_USE_MOCK !== 'false') {
        toast({ title: 'Farm deleted', variant: 'success' })
      } else {
        await deleteFarm.mutateAsync(deleteId)
        toast({ title: 'Farm deleted successfully', variant: 'success' })
      }
      setDeleteId(null)
    } catch {
      toast({ title: 'Failed to delete farm', variant: 'destructive' })
    }
  }

  if (isLoading) return <LoadingPage />

  return (
    <div>
      <PageHeader
        title="My Farms"
        description="Manage your farm boundaries, crops, and monitoring"
        action={{ label: 'Add Farm', onClick: () => navigate('/farms/new'), icon: Plus }}
      />

      <div className="mb-6 max-w-sm">
        <SearchInput value={search} onChange={setSearch} placeholder="Search farms..." />
      </div>

      {!farms?.length ? (
        <EmptyState
          icon={Tractor}
          title="No farms yet"
          description="Create your first farm to start monitoring crop health with satellite imagery."
          action={{ label: 'Create Farm', onClick: () => navigate('/farms/new') }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {farms.map((farm, i) => (
            <motion.div
              key={farm.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <MapPreview
                    boundary={farm.boundary}
                    center={
                      farm.centroid
                        ? [farm.centroid.coordinates[1], farm.centroid.coordinates[0]]
                        : undefined
                    }
                    height="160px"
                  />
                  <div className="absolute top-2 right-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="secondary" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/farms/${farm.id}/edit`)}>
                          <Pencil className="h-4 w-4 mr-2" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => setDeleteId(farm.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <Link to={`/farms/${farm.id}`} className="hover:underline">
                      <h3 className="font-semibold">{farm.name}</h3>
                    </Link>
                    <StatusBadge status={farm.status} />
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
                    <MapPin className="h-3.5 w-3.5" />
                    {farm.village}, {farm.district}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Area</span>
                    <span className="font-medium">{formatNumber(farm.area_hectares)} ha</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={Boolean(deleteId)} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Farm</DialogTitle>
            <DialogDescription>
              This action cannot be undone. All satellite data and predictions for this farm will be
              removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
