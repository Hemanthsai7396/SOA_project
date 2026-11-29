import React, { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { IoInformationCircleOutline } from 'react-icons/io5'

export interface MapWaypoint {
  name: string
  lat: number
  lng: number
  type: 'pickup' | 'delivery' | 'equipment'
  address?: string
}

export interface MapViewProps {
  pickupLocation?: string
  deliveryLocation?: string
  currentStatus?: string
  height?: string
  className?: string
}

// Coordinates for industrial hub defaults if text string cannot be geocoded
const DEFAULT_LOCATIONS: Record<string, [number, number]> = {
  'North Hub': [19.076, 72.8777],
  'Zone 1': [19.1136, 72.8697],
  'Main Yard': [19.0178, 72.8478],
  'Metro Expressway': [19.2183, 72.9781],
  'Site C': [19.1856, 72.9624],
}

function resolveCoordinates(text?: string, fallbackOffset = 0): [number, number] {
  if (!text) return [19.076 + fallbackOffset * 0.05, 72.8777 + fallbackOffset * 0.05]
  for (const [key, coords] of Object.entries(DEFAULT_LOCATIONS)) {
    if (text.toLowerCase().includes(key.toLowerCase())) {
      return [coords[0] + fallbackOffset * 0.02, coords[1] + fallbackOffset * 0.02]
    }
  }
  // Generate consistent deterministic coordinates from string hash
  let hash = 0
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i)
    hash |= 0
  }
  const latDelta = ((Math.abs(hash) % 100) / 100) * 0.15
  const lngDelta = ((Math.abs(hash >> 3) % 100) / 100) * 0.15
  return [19.076 + latDelta + fallbackOffset * 0.04, 72.8777 + lngDelta + fallbackOffset * 0.04]
}

export const MapView: React.FC<MapViewProps> = ({
  pickupLocation = 'Main Equipment Yard',
  deliveryLocation = 'Construction Job Site',
  currentStatus = 'IN_TRANSIT',
  height = '360px',
  className = '',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)

  useEffect(() => {
    if (!mapContainerRef.current) return

    // If map already initialized on this container, clean it up first
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove()
      mapInstanceRef.current = null
    }

    const pickupCoords = resolveCoordinates(pickupLocation, 0)
    const deliveryCoords = resolveCoordinates(deliveryLocation, 1)

    const map = L.map(mapContainerRef.current, {
      center: pickupCoords,
      zoom: 11,
      scrollWheelZoom: false,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(map)

    // Custom marker icons
    const pickupIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `
        <div style="background-color: #f59e0b; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #0f172a; font-weight: bold; border: 2px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">
          P
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    })

    const deliveryIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `
        <div style="background-color: #10b981; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 2px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">
          D
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    })

    // Add Markers
    const marker1 = L.marker(pickupCoords, { icon: pickupIcon }).addTo(map)
    marker1.bindPopup(`<b>Pickup Location:</b><br/>${pickupLocation}`)

    const marker2 = L.marker(deliveryCoords, { icon: deliveryIcon }).addTo(map)
    marker2.bindPopup(`<b>Delivery Destination:</b><br/>${deliveryLocation}`)

    // Draw route polyline
    const routeLine = L.polyline([pickupCoords, deliveryCoords], {
      color: '#f59e0b',
      weight: 4,
      opacity: 0.8,
      dashArray: currentStatus === 'IN_TRANSIT' ? '6, 8' : undefined,
    }).addTo(map)

    // Fit bounds to markers
    const group = L.featureGroup([marker1, marker2, routeLine])
    map.fitBounds(group.getBounds().pad(0.3))

    mapInstanceRef.current = map

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [pickupLocation, deliveryLocation, currentStatus])

  return (
    <div className={`flex flex-col rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm ${className}`}>
      {/* Notice Banner explaining backend telemetry capability per requirement 20 & 42 */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-amber-500/10 border-b border-amber-500/20 text-xs text-amber-800 dark:text-amber-300">
        <IoInformationCircleOutline className="h-4 w-4 shrink-0 text-amber-500" />
        <span>
          <strong>Telemetry Note:</strong> Real-time GPS IoT tracking hardware stream is not integrated in current backend. Visualizing scheduled dispatch route between logistics hubs.
        </span>
      </div>

      <div ref={mapContainerRef} style={{ height, width: '100%' }} className="relative z-0" />

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-amber-500 border border-white" />
            <span>Pickup: <strong>{pickupLocation}</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-emerald-500 border border-white" />
            <span>Destination: <strong>{deliveryLocation}</strong></span>
          </div>
        </div>
        <div className="text-slate-400">OpenStreetMap &bull; Leaflet Engine</div>
      </div>
    </div>
  )
}

export default MapView
