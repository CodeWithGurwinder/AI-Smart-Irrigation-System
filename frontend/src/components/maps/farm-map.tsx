import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet-draw'
import type { GeoJSONPolygon } from '@/types'
import { cn } from '@/lib/utils'

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

interface FarmMapProps {
  boundary?: GeoJSONPolygon | null
  center?: [number, number]
  zoom?: number
  className?: string
  editable?: boolean
  onBoundaryChange?: (boundary: GeoJSONPolygon) => void
  layers?: Array<{
    id: string
    label: string
    visible: boolean
    color?: string
  }>
  height?: string
}

export function FarmMap({
  boundary,
  center = [30.9, 75.85],
  zoom = 13,
  className,
  editable = false,
  onBoundaryChange,
  height = '400px',
}: FarmMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const drawnItemsRef = useRef<L.FeatureGroup | null>(null)

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const map = L.map(mapRef.current).setView(center, zoom)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map)

    const satelliteLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { attribution: 'Tiles &copy; Esri', maxZoom: 19 },
    )

    const baseMaps = {
      Street: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }),
      Satellite: satelliteLayer,
    }

    L.control.layers(baseMaps).addTo(map)

    const drawnItems = new L.FeatureGroup()
    map.addLayer(drawnItems)
    drawnItemsRef.current = drawnItems

    if (editable) {
      const drawControl = new L.Control.Draw({
        draw: {
          polygon: { allowIntersection: false, showArea: true },
          polyline: false,
          rectangle: {},
          circle: false,
          marker: false,
          circlemarker: false,
        },
        edit: { featureGroup: drawnItems },
      })
      map.addControl(drawControl)

      map.on(L.Draw.Event.CREATED, (e: L.LeafletEvent) => {
        const event = e as L.DrawEvents.Created
        const layer = event.layer
        drawnItems.clearLayers()
        drawnItems.addLayer(layer)

        const geojson = layer.toGeoJSON()
        if (geojson.geometry.type === 'Polygon' && onBoundaryChange) {
          onBoundaryChange(geojson.geometry as GeoJSONPolygon)
        }
      })

      map.on(L.Draw.Event.EDITED, () => {
        drawnItems.eachLayer((layer) => {
          const geojson = (layer as L.Polygon).toGeoJSON()
          if (geojson.geometry.type === 'Polygon' && onBoundaryChange) {
            onBoundaryChange(geojson.geometry as GeoJSONPolygon)
          }
        })
      })
    }

    mapInstanceRef.current = map

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [center, zoom, editable, onBoundaryChange])

  useEffect(() => {
    const map = mapInstanceRef.current
    const drawnItems = drawnItemsRef.current
    if (!map || !drawnItems || !boundary) return

    drawnItems.clearLayers()
    const geoJsonLayer = L.geoJSON(
      { type: 'Feature', geometry: boundary, properties: {} } as GeoJSON.Feature<GeoJSON.Polygon>,
      {
        style: {
          color: '#16a34a',
          weight: 2,
          fillColor: '#16a34a',
          fillOpacity: 0.2,
        },
      },
    )
    drawnItems.addLayer(geoJsonLayer)
    map.fitBounds(geoJsonLayer.getBounds(), { padding: [20, 20] })
  }, [boundary])

  return (
    <div
      ref={mapRef}
      className={cn('rounded-lg border overflow-hidden', className)}
      style={{ height }}
    />
  )
}

interface MapPreviewProps {
  boundary?: GeoJSONPolygon | null
  center?: [number, number]
  className?: string
  height?: string
}

export function MapPreview({ boundary, center, className, height = '200px' }: MapPreviewProps) {
  return (
    <FarmMap
      boundary={boundary}
      center={center ?? (boundary ? undefined : [30.9, 75.85])}
      className={className}
      height={height}
      zoom={14}
    />
  )
}
