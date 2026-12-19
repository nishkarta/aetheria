'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface AtlasPin {
  id: string;
  locationName: string;
  cityName: string;
  entries: any[];
  lat: number;
  lng: number;
}

export interface AtlasMapCommand {
  type: 'fitBounds' | 'flyTo' | 'zoomIn' | 'zoomOut';
  lat?: number;
  lng?: number;
  zoom?: number;
  seq: number;
}

interface AtlasLeafletMapProps {
  pins: AtlasPin[];
  activePinId: string | null;
  onSelectPin: (pinId: string | null) => void;
  isDarkMode: boolean;
  mapCommand: AtlasMapCommand | null;
  popupContent?: React.ReactNode;
}

const OSM_FALLBACK_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

function getTileConfig(isDarkMode: boolean): {
  url: string;
  attribution: string;
  subdomains: string;
} {
  const cartoKey = process.env.NEXT_PUBLIC_CARTO_API_KEY?.trim();
  if (cartoKey) {
    const style = isDarkMode ? 'dark_all' : 'light_all';
    return {
      url: `https://{s}.basemaps.cartocdn.com/${style}/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(
        cartoKey
      )}`,
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
    };
  }
  return {
    url: OSM_FALLBACK_TILES,
    attribution: '&copy; OpenStreetMap contributors',
    subdomains: 'abc',
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fitMapToPins(map: L.Map, pins: AtlasPin[], animate = true) {
  if (pins.length === 0) {
    map.setView([20, 10], 2, { animate });
    return;
  }
  if (pins.length === 1 && pins[0]) {
    if (animate) {
      map.flyTo([pins[0].lat, pins[0].lng], 9, { duration: 0.7 });
    } else {
      map.setView([pins[0].lat, pins[0].lng], 9);
    }
    return;
  }
  const bounds = L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number]));
  map.fitBounds(bounds, {
    padding: [64, 64],
    maxZoom: 11,
    animate,
  });
}

function flyToPinWithCardRoom(
  map: L.Map,
  lat: number,
  lng: number,
  targetZoom: number,
  duration = 0.7
) {
  // Offset the map center northward so the pin lands in the lower half of the viewport
  // with plenty of vertical space above it for the full preview card.
  const projected = map.project([lat, lng], targetZoom);
  const offsetCenter = map.unproject(L.point(projected.x, projected.y - 110), targetZoom);
  map.flyTo(offsetCenter, targetZoom, { duration });
}

export const AtlasLeafletMap: React.FC<AtlasLeafletMapProps> = ({
  pins,
  activePinId,
  onSelectPin,
  isDarkMode,
  mapCommand,
  popupContent,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const cardWrapperRef = useRef<HTMLDivElement>(null);
  const [cardCoords, setCardCoords] = useState<{
    left: number;
    top: number;
    caretLeft: number;
  } | null>(null);
  const hasAutoFittedRef = useRef(false);
  const onSelectPinRef = useRef(onSelectPin);
  onSelectPinRef.current = onSelectPin;

  // Initialize Leaflet map once on mount
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [20, 10],
      zoom: 2,
      minZoom: 2,
      maxZoom: 18,
      zoomControl: false,
      worldCopyJump: true,
    });

    const tileCfg = getTileConfig(isDarkMode);
    const tileLayer = L.tileLayer(tileCfg.url, {
      attribution: tileCfg.attribution,
      subdomains: tileCfg.subdomains,
      maxZoom: 20,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    map.on('click', () => {
      onSelectPinRef.current(null);
    });

    mapRef.current = map;
    tileLayerRef.current = tileLayer;
    markersLayerRef.current = markersLayer;

    // Ensure proper sizing after modal/tab transition
    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 100);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      hasAutoFittedRef.current = false;
    };
  }, []);

  // Switch CARTO basemap when dark/light mode changes
  useEffect(() => {
    if (!tileLayerRef.current) return;
    tileLayerRef.current.setUrl(getTileConfig(isDarkMode).url);
  }, [isDarkMode]);

  // Render dynamic cluster markers whenever pins or activePinId change
  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    for (const pin of pins) {
      const isActive = activePinId === pin.id;
      const count = pin.entries.length;
      const safeCity = escapeHtml(pin.cityName);

      const icon = L.divIcon({
        className: 'aetheria-leaflet-pin',
        iconSize: [120, 56],
        iconAnchor: [60, 20],
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;user-select:none;">
            <div style="
              position:relative;
              width:30px;
              height:30px;
              border-radius:9999px;
              background:var(--accent, #486553);
              color:var(--accent-contrast, #ffffff);
              display:flex;
              align-items:center;
              justify-content:center;
              font-weight:700;
              font-size:12px;
              box-shadow:0 4px 12px rgba(0,0,0,0.28), 0 0 0 ${isActive ? '5px' : '3px'} color-mix(in srgb, var(--accent, #486553) 35%, transparent);
              transform:${isActive ? 'scale(1.12)' : 'scale(1)'};
              transition:transform 180ms ease, box-shadow 180ms ease;
            ">
              ${count}
            </div>
            <div style="
              margin-top:4px;
              padding:2px 7px;
              border-radius:6px;
              font-size:10px;
              font-weight:600;
              line-height:1.25;
              white-space:nowrap;
              background:var(--bg-card, #ffffff);
              color:var(--text-main, #181a18);
              border:1px solid var(--border-subtle, rgba(0,0,0,0.12));
              box-shadow:0 2px 6px rgba(0,0,0,0.12);
            ">${safeCity}</div>
          </div>
        `,
      });

      const marker = L.marker([pin.lat, pin.lng], { icon });
      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        const nextPinId = activePinId === pin.id ? null : pin.id;
        onSelectPinRef.current(nextPinId);
        if (nextPinId) {
          flyToPinWithCardRoom(map, pin.lat, pin.lng, Math.max(map.getZoom(), 9), 0.65);
        }
      });

      marker.addTo(markersLayer);
    }

    if (!hasAutoFittedRef.current && pins.length > 0) {
      hasAutoFittedRef.current = true;
      fitMapToPins(map, pins, false);
    }
  }, [pins, activePinId]);

  // Compute fixed viewport coordinates for the portaled preview card so it never clips
  const updateCardPosition = useCallback(() => {
    const map = mapRef.current;
    const activePin = activePinId ? pins.find((p) => p.id === activePinId) : null;
    if (!map || !activePin || !popupContent) {
      setCardCoords(null);
      return;
    }

    const pt = map.latLngToContainerPoint([activePin.lat, activePin.lng]);
    const rect = map.getContainer().getBoundingClientRect();
    const pinScreenX = rect.left + pt.x;
    const pinScreenY = rect.top + pt.y;

    const cardWidth = cardWrapperRef.current?.offsetWidth || 288;
    const cardHeight = cardWrapperRef.current?.offsetHeight || 280;

    let left = pinScreenX - cardWidth / 2;
    let top = pinScreenY - cardHeight - 22;

    // Clamp cleanly to browser viewport edges
    left = Math.max(12, Math.min(left, window.innerWidth - cardWidth - 12));
    top = Math.max(12, Math.min(top, window.innerHeight - cardHeight - 12));

    const caretLeft = Math.max(18, Math.min(pinScreenX - left, cardWidth - 18));

    setCardCoords({ left, top, caretLeft });
  }, [activePinId, pins, popupContent]);

  useEffect(() => {
    updateCardPosition();
    const map = mapRef.current;
    if (!map) return;

    map.on('move', updateCardPosition);
    map.on('zoom', updateCardPosition);
    map.on('moveend', updateCardPosition);
    map.on('zoomend', updateCardPosition);
    window.addEventListener('resize', updateCardPosition);
    window.addEventListener('scroll', updateCardPosition, true);

    return () => {
      map.off('move', updateCardPosition);
      map.off('zoom', updateCardPosition);
      map.off('moveend', updateCardPosition);
      map.off('zoomend', updateCardPosition);
      window.removeEventListener('resize', updateCardPosition);
      window.removeEventListener('scroll', updateCardPosition, true);
    };
  }, [updateCardPosition]);

  useEffect(() => {
    if (!cardWrapperRef.current) return;
    const ro = new ResizeObserver(() => {
      updateCardPosition();
    });
    ro.observe(cardWrapperRef.current);
    return () => ro.disconnect();
  }, [updateCardPosition, activePinId]);

  // Execute imperative commands from filter pills & zoom/recenter controls
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapCommand) return;

    if (mapCommand.type === 'zoomIn') {
      map.zoomIn();
    } else if (mapCommand.type === 'zoomOut') {
      map.zoomOut();
    } else if (
      mapCommand.type === 'flyTo' &&
      typeof mapCommand.lat === 'number' &&
      typeof mapCommand.lng === 'number'
    ) {
      flyToPinWithCardRoom(map, mapCommand.lat, mapCommand.lng, mapCommand.zoom ?? 10, 0.8);
    } else if (mapCommand.type === 'fitBounds') {
      fitMapToPins(map, pins, true);
    }
  }, [mapCommand, pins]);

  return (
    <>
      <div
        ref={containerRef}
        className="w-full h-full z-0"
        style={{ background: 'var(--bg-base)' }}
      />
      {typeof document !== 'undefined' && popupContent
        ? createPortal(
            <div
              ref={cardWrapperRef}
              style={{
                position: 'fixed',
                left: cardCoords ? `${cardCoords.left}px` : '-9999px',
                top: cardCoords ? `${cardCoords.top}px` : '-9999px',
                opacity: cardCoords ? 1 : 0,
                zIndex: 50,
              }}
              className="pointer-events-auto transition-opacity duration-150"
            >
              <div className="relative">
                {popupContent}
                {cardCoords && (
                  <div
                    style={{ left: `${cardCoords.caretLeft}px` }}
                    className="w-3 h-3 bg-[var(--bg-card)] rotate-45 absolute -bottom-1.5 -translate-x-1/2 border-r border-b border-[var(--border-subtle)] pointer-events-none"
                  />
                )}
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
};
