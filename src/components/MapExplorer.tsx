"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Plus,
  Minus,
  MapPin as MapPinIcon,
  Navigation,
  X,
  Leaf,
  CheckCircle2,
  FileCheck2,
  LocateFixed,
  Wifi,
  WifiOff,
  RefreshCw,
  ClipboardList,
  Clock,
  Camera,
  XCircle,
  Droplets,
  Ruler
} from "lucide-react";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import { VerificationModal } from "@/components/VerificationModal";
import { useGame } from "@/context/GameContext";
import { getCurrentGPS, getDistanceMeters, watchCurrentGPS } from "@/lib/geo";
import {
  loadSavedCustomPins,
  saveCustomPinsLocally,
  queueOfflineRecord,
  syncPendingOfflineRecords,
  getPendingOfflineCount,
  fetchCloudSightings,
  type OfflineSightingRecord,
} from "@/lib/offlineQueue";

import {
  HUANCAYO_MISSIONS,
  type MissionCategory,
  type PlantMarkerData,
} from "@/data/mapMissions";

interface MapExplorerProps {
  activeCategory?: MissionCategory | null;
  focusedMission?: {
    marker: PlantMarkerData;
    triggerId: number;
    openVerify?: boolean;
  } | null;
  onLiveGpsChange?: (gps: { lat: number; lng: number; accuracy: number }) => void;
  heightClassName?: string;
}

export const MapExplorer: React.FC<MapExplorerProps> = ({
  activeCategory = null,
  focusedMission = null,
  onLiveGpsChange,
  heightClassName = "h-[360px] sm:h-[400px] md:h-[460px]",
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const markersLayerRef = useRef<LayerGroup | null>(null);
  const {
    isObjectiveCompleted,
    verifyAndCompleteObjective,
    submissionRequests,
    approvedCommunityMissions,
    submitPlantRequest,
    currentUser,
  } = useGame();

  const [selectedMarker, setSelectedMarker] = useState<PlantMarkerData | null>(null);
  const [verifyingMarker, setVerifyingMarker] = useState<PlantMarkerData | null>(null);
  const [mapType, setMapType] = useState<"google_hybrid" | "google_sat" | "google_streets" | "osm">("google_hybrid");
  const [userCreatedPins, setUserCreatedPins] = useState<PlantMarkerData[]>([]);
  const [tempPinCoord, setTempPinCoord] = useState<{ lat: number; lng: number } | null>(null);
  const [newPinName, setNewPinName] = useState("");
  const [zoneReference, setZoneReference] = useState("");
  const [newPinDesc, setNewPinDesc] = useState("");
  const [requestType, setRequestType] = useState<"new_plant" | "urgent_watering" | "care_task">("new_plant");
  const [newPinPhoto, setNewPinPhoto] = useState<string>("");
  const [avatarPos, setAvatarPos] = useState<{ lat: number; lng: number } | null>(null);
  const [showRequestsModal, setShowRequestsModal] = useState(false);
  const [requestToast, setRequestToast] = useState<string | null>(null);

  // Live GPS + Offline-first Sync State
  const [liveGps, setLiveGps] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  // Load saved custom pins, fetch cloud sightings, start real-time GPS watch, and monitor online/offline sync
  useEffect(() => {
    const saved = loadSavedCustomPins().map((p) => ({
      ...p,
      missionCategory: "mapeo" as MissionCategory,
    }));
    if (saved.length > 0) {
      setUserCreatedPins(saved);
    }

    // Fetch shared sightings from Supabase (if configured)
    fetchCloudSightings().then((cloudPins) => {
      if (cloudPins.length === 0) return;
      const mapped = cloudPins.map((p) => ({
        ...p,
        missionCategory: "mapeo" as MissionCategory,
      }));
      setUserCreatedPins((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const merged = [...prev, ...mapped.filter((c) => !existingIds.has(c.id))];
        saveCustomPinsLocally(merged as unknown as OfflineSightingRecord[]);
        return merged;
      });
    });

    // Real-time continuous GPS tracking (only auto-center avatar if within 30 km of Huancayo)
    const stopWatch = watchCurrentGPS(
      (pos) => {
        const distToHuancayo = getDistanceMeters(
          pos.lat,
          pos.lng,
          -12.0651,
          -75.2049
        );
        if (distToHuancayo <= 30000) {
          setLiveGps(pos);
          onLiveGpsChange?.(pos);
        }
      },
      () => {
        // Silent fallback if user hasn't granted GPS yet; button still lets them retry
      }
    );

    const updateOnlineStatus = async () => {
      const online = typeof navigator !== "undefined" ? navigator.onLine : true;
      setIsOnline(online);
      if (online) {
        await syncPendingOfflineRecords();
      }
      const pending = await getPendingOfflineCount();
      setPendingSyncCount(pending);
    };

    updateOnlineStatus();
    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);
    return () => {
      stopWatch();
      window.removeEventListener("online", updateOnlineStatus);
      window.removeEventListener("offline", updateOnlineStatus);
    };
  }, []);

  const tileLayerRef = useRef<unknown>(null);

  const getTileUrl = (type: string) => {
    switch (type) {
      case "google_hybrid":
        return "https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}";
      case "google_sat":
        return "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}";
      case "google_streets":
        return "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}";
      case "osm":
      default:
        return "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    }
  };

  // Sync when parent focuses a mission from the Guided Panel
  useEffect(() => {
    if (!focusedMission) return;
    const { marker, openVerify } = focusedMission;
    mapInstanceRef.current?.flyTo([marker.lat, marker.lng], 16, {
      animate: true,
      duration: 0.9,
    });
    if (openVerify) {
      setSelectedMarker(null);
      setVerifyingMarker(marker);
    } else {
      setSelectedMarker(marker);
    }
  }, [focusedMission]);

  const renderAllMarkers = useCallback(
    (
      L: typeof import("leaflet"),
      markersGroup: LayerGroup
    ) => {
      markersGroup.clearLayers();

      const effectivePlayerPos = avatarPos || liveGps;
      const baseMarkers = HUANCAYO_MISSIONS.map((m) => {
        if (m.id !== "geraldine-player") return m;
        return {
          ...m,
          name: currentUser?.name || m.name,
          imageUrl: currentUser?.avatarUrl || "/assets/avatar-default.svg",
          ...(effectivePlayerPos
            ? {
                lat: effectivePlayerPos.lat,
                lng: effectivePlayerPos.lng,
                location: avatarPos
                  ? `Avatar en (${avatarPos.lat.toFixed(4)}, ${avatarPos.lng.toFixed(4)}) · Arrastrable`
                  : `Ubicación en vivo (${liveGps!.lat.toFixed(4)}, ${liveGps!.lng.toFixed(4)} · ±${liveGps!.accuracy} m)`,
              }
            : {}),
        };
      });
      const pendingPins: PlantMarkerData[] = submissionRequests
        .filter((r) => r.status === "pending" || r.status === "assigned")
        .map((r) => ({
          id: `pending-${r.id}`,
          name: r.name,
          scientificName: r.scientificName || "Por confirmar en curaduría",
          category:
            r.status === "assigned"
              ? "Inspección asignada"
              : "⏳ Pendiente de verificación oficial",
          missionCategory: r.missionCategory,
          description: r.traditionalUses
            ? `${r.description} Usos: ${r.traditionalUses}`
            : r.description,
          location: r.zoneReference || r.location,
          lat: r.lat,
          lng: r.lng,
          type: "plant",
          points: 0,
          imageUrl: r.photoUrl || "/assets/cantuta-mission.jpg",
          curationStatus: r.status,
          discoveredBy: r.discoveredBy || r.submittedByName,
          discoveredByInstitution: r.discoveredByInstitution,
          assignedInspector: r.assignedInspector,
        }));

      const allData = [
        ...baseMarkers,
        ...approvedCommunityMissions,
        ...pendingPins,
        ...userCreatedPins,
      ];

      // Draw real-time GPS accuracy halo around player if liveGps is active
      if (liveGps) {
        const radiusCircle = L.circle([liveGps.lat, liveGps.lng], {
          radius: Math.min(liveGps.accuracy, 250),
          color: "#10B981",
          fillColor: "#34D399",
          fillOpacity: 0.16,
          weight: 1.5,
        });
        markersGroup.addLayer(radiusCircle);
      }

      allData.forEach((item) => {
        const isPlayer = item.type === "player";
        const isVisited = isObjectiveCompleted(item.id);
        const matchesCategory =
          !activeCategory || isPlayer || item.missionCategory === activeCategory;
        const opacityStyle = matchesCategory ? "opacity: 1; transform: scale(1);" : "opacity: 0.35; transform: scale(0.86);";

        let pinHtml = "";

        if (isPlayer) {
          pinHtml = `
            <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer;">
              <div style="position: absolute; top: -38px; white-space: nowrap; background: rgba(255,255,255,0.96); color: #202B1D; font-weight: 800; font-size: 11px; padding: 3px 10px; border-radius: 9999px; box-shadow: 0 4px 15px rgba(0,0,0,0.15); border: 1px solid #E4E3D5;">
                ¡Misiones en el mapa! <span style="color:#3E7E36;">&gt;</span>
              </div>
              <div style="width: 44px; height: 44px; border-radius: 9999px; background: #52A447; border: 3px solid #FFFFFF; box-shadow: 0 4px 14px rgba(62,126,54,0.45); overflow: hidden; display: flex; align-items: center; justify-content: center;">
                <img src="${item.imageUrl}" style="width: 100%; height: 100%; object-fit: cover;" />
              </div>
            </div>
          `;
        } else {
          // Category-differentiated & curation-status pins
          let pinColor = "#16A34A";
          let pinEmoji = "🌿";
          if (item.curationStatus === "pending" || item.curationStatus === "assigned") {
            pinColor = "#F59E0B";
            pinEmoji = item.curationStatus === "assigned" ? "🔍" : "⏳";
          } else if (item.missionCategory === "riego") {
            pinColor = isVisited ? "#15803D" : "#F59E0B";
            pinEmoji = isVisited ? "✓" : "💧";
          } else if (item.missionCategory === "mapeo") {
            pinColor = isVisited ? "#15803D" : "#8B5CF6";
            pinEmoji = isVisited ? "✓" : "🌱";
          } else if (item.missionCategory === "seguimiento") {
            pinColor = isVisited ? "#15803D" : "#0284C7";
            pinEmoji = isVisited ? "✓" : "📏";
          } else {
            pinColor = isVisited ? "#14532D" : "#16A34A";
            pinEmoji = isVisited ? "✓" : "🌿";
          }

          pinHtml = `
            <div style="cursor: pointer; filter: drop-shadow(0 4px 10px rgba(0,0,0,0.3)); transition: all 0.25s; ${opacityStyle}">
              <div style="background: ${pinColor}; width: 36px; height: 36px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; border: 2.5px solid #FFFFFF;">
                <span style="transform: rotate(45deg); font-size: 16px; color: #FFFFFF;">${pinEmoji}</span>
              </div>
            </div>
          `;
        }

        const customIcon = L.divIcon({
          className: "custom-leaflet-pin",
          html: pinHtml,
          iconSize: isPlayer ? [44, 44] : [36, 36],
          iconAnchor: isPlayer ? [22, 22] : [18, 36],
        });

        const marker = L.marker([item.lat, item.lng], {
          icon: customIcon,
          draggable: isPlayer,
        });
        if (isPlayer) {
          marker.on("dragend", (ev) => {
            const pos = ev.target.getLatLng();
            setAvatarPos({ lat: pos.lat, lng: pos.lng });
            onLiveGpsChange?.({ lat: pos.lat, lng: pos.lng, accuracy: 15 });
          });
        }
        marker.on("click", () => {
          setSelectedMarker(item);
        });

        markersGroup.addLayer(marker);
      });
    },
    [isObjectiveCompleted, userCreatedPins, approvedCommunityMissions, submissionRequests, liveGps, avatarPos, activeCategory, onLiveGpsChange, currentUser]
  );

  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;

      const L = (await import("leaflet")).default;

      const map = L.map(mapContainerRef.current, {
        center: [-12.0651, -75.2049],
        zoom: 14,
        zoomControl: false,
        attributionControl: false,
      });

      mapInstanceRef.current = map;

      const baseTile = L.tileLayer(getTileUrl(mapType), {
        maxZoom: 20,
        subdomains: ["mt0", "mt1", "mt2", "mt3"],
      }).addTo(map);

      tileLayerRef.current = baseTile;

      const markersGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markersGroup;

      map.on("click", (e) => {
        if (!isMounted) return;
        const nextPos = { lat: e.latlng.lat, lng: e.latlng.lng };
        setAvatarPos(nextPos);
        onLiveGpsChange?.({ ...nextPos, accuracy: 15 });
        setTempPinCoord(nextPos);
      });

      renderAllMarkers(L, markersGroup);
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    async function updateTiles() {
      if (!mapInstanceRef.current || !tileLayerRef.current) return;
      const L = (await import("leaflet")).default;

      mapInstanceRef.current.removeLayer(tileLayerRef.current as import("leaflet").Layer);
      const newLayer = L.tileLayer(getTileUrl(mapType), {
        maxZoom: 20,
        subdomains: ["mt0", "mt1", "mt2", "mt3"],
      }).addTo(mapInstanceRef.current);

      tileLayerRef.current = newLayer;
    }
    updateTiles();
  }, [mapType]);

  useEffect(() => {
    async function updateMarkers() {
      if (!mapInstanceRef.current || !markersLayerRef.current) return;
      const L = (await import("leaflet")).default;
      renderAllMarkers(L, markersLayerRef.current);
    }
    updateMarkers();
  }, [renderAllMarkers]);

  const handleZoomIn = () => {
    mapInstanceRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapInstanceRef.current?.zoomOut();
  };

  const handleLocateGPS = async () => {
    setIsLocating(true);
    setGpsError(null);
    try {
      const pos = liveGps || (await getCurrentGPS());
      setLiveGps(pos);
      mapInstanceRef.current?.flyTo([pos.lat, pos.lng], 17, {
        animate: true,
        duration: 1.1,
      });
      setSelectedMarker({
        ...HUANCAYO_MISSIONS[0],
        lat: pos.lat,
        lng: pos.lng,
        location: `Tu ubicación actual (${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)} · ±${pos.accuracy} m)`,
      });

      // Also refresh live GPS position in background for maximum accuracy
      getCurrentGPS()
        .then((fresh) => {
          setLiveGps(fresh);
          mapInstanceRef.current?.flyTo([fresh.lat, fresh.lng], 17, {
            animate: true,
            duration: 0.8,
          });
        })
        .catch(() => {});
    } catch (err) {
      setGpsError(err instanceof Error ? err.message : "No se pudo obtener GPS.");
      setTimeout(() => setGpsError(null), 4000);
    } finally {
      setIsLocating(false);
    }
  };

  // Launch verification modal for this marker
  const handleStartVerification = (marker: PlantMarkerData) => {
    setVerifyingMarker(marker);
    setSelectedMarker(null);
  };

  const handleSaveCustomPin = async () => {
    if (!tempPinCoord || !newPinName.trim()) return;

    const locationLabel = `Lat: ${tempPinCoord.lat.toFixed(4)}, Lng: ${tempPinCoord.lng.toFixed(4)}`;
    const defaultDesc =
      requestType === "urgent_watering"
        ? "Reporte ciudadano: ejemplar requiere riego urgente (+7 días)."
        : requestType === "care_task"
        ? "Tarea de seguimiento y cuidado sugerida por la comunidad."
        : "Nuevo ejemplar nativo registrado en campo para validación.";

    const missionCategory: MissionCategory =
      requestType === "urgent_watering"
        ? "riego"
        : requestType === "care_task"
        ? "seguimiento"
        : "mapeo";

    submitPlantRequest({
      requestType,
      missionCategory,
      name: newPinName.trim(),
      scientificName: "Especie reportada por la comunidad",
      description: newPinDesc.trim() || defaultDesc,
      zoneReference: zoneReference.trim() || "Valle del Mantaro, Huancayo",
      traditionalUses: newPinDesc.trim() || undefined,
      location: zoneReference.trim()
        ? `${zoneReference.trim()} (${tempPinCoord.lat.toFixed(4)}, ${tempPinCoord.lng.toFixed(4)})`
        : locationLabel,
      lat: tempPinCoord.lat,
      lng: tempPinCoord.lng,
      points: 40,
      photoUrl: newPinPhoto || "/assets/cantuta-mission.jpg",
    });

    if (!isOnline) {
      const offlineRecord: OfflineSightingRecord = {
        id: `req-${Date.now()}`,
        name: newPinName.trim(),
        scientificName: "Pendiente de validación",
        category: "Solicitud Ciudadana",
        description: newPinDesc.trim() || defaultDesc,
        location: locationLabel,
        lat: tempPinCoord.lat,
        lng: tempPinCoord.lng,
        type: "plant",
        points: 25,
        imageUrl: newPinPhoto || "/assets/cantuta-mission.jpg",
        expectedCode: "BIOWANKA",
        createdAt: new Date().toISOString(),
        synced: false,
      };
      await queueOfflineRecord(offlineRecord);
      const pending = await getPendingOfflineCount();
      setPendingSyncCount(pending);
    }

    setTempPinCoord(null);
    setNewPinName("");
    setZoneReference("");
    setNewPinDesc("");
    setNewPinPhoto("");
    setRequestType("new_plant");
    setRequestToast(
      "¡Reporte enviado! (+40 EcoPuntos) Un miembro de nuestro equipo verificará tu hallazgo en campo para hacerlo oficial."
    );
    setTimeout(() => setRequestToast(null), 5000);
  };

  return (
    <div id="mapa-exploracion" className={`relative w-full ${heightClassName} rounded-3xl overflow-hidden border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-[#EBF3FF] z-0`}>

      {/* Contenedor del Mapa Leaflet */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* TOP-LEFT PILL: Estilo Card limpia de la referencia */}
      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 flex items-center gap-2 bg-white/95 backdrop-blur-md text-[#18181A] px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl border border-slate-200/80 shadow-md select-none max-w-[calc(100%-6rem)] sm:max-w-none">
        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-xl bg-[#EAF2FF] flex items-center justify-center shrink-0">
          <MapPinIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2563EB]" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-extrabold font-heading text-xs sm:text-sm tracking-tight leading-tight text-[#18181A] truncate">
            Huancayo · Valle del Mantaro
          </span>
          <span className="text-[10px] text-slate-500 font-semibold leading-tight hidden sm:inline">
            Exploración satelital en vivo
          </span>
        </div>
      </div>

      {/* TOP-RIGHT CONTROLS: Capas & GPS (Stacked cleanly below title on mobile to prevent overlap) */}
      <div className="absolute top-14 left-3 sm:top-4 sm:left-auto sm:right-4 z-20 flex flex-wrap items-center gap-1.5 sm:gap-2 max-w-[calc(100%-1.5rem)]">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-md p-1 flex items-center gap-0.5 sm:gap-1">
          <button
            onClick={() => setMapType("google_hybrid")}
            className={`px-2.5 py-1 rounded-xl text-[10px] sm:text-[11px] font-black font-heading transition-all ${mapType === "google_hybrid"
                ? "bg-[#18181A] text-white shadow-xs"
                : "text-slate-500 hover:text-[#18181A] hover:bg-slate-100"
              }`}
          >
            Híbrido
          </button>
          <button
            onClick={() => setMapType("google_sat")}
            className={`px-2.5 py-1 rounded-xl text-[10px] sm:text-[11px] font-black font-heading transition-all ${mapType === "google_sat"
                ? "bg-[#18181A] text-white shadow-xs"
                : "text-slate-500 hover:text-[#18181A] hover:bg-slate-100"
              }`}
          >
            Satélite
          </button>
          <button
            onClick={() => setMapType("google_streets")}
            className={`hidden sm:inline-block px-2.5 py-1 rounded-xl text-[10px] sm:text-[11px] font-black font-heading transition-all ${mapType === "google_streets"
                ? "bg-[#18181A] text-white shadow-xs"
                : "text-slate-500 hover:text-[#18181A] hover:bg-slate-100"
              }`}
          >
            Calles
          </button>
        </div>

        <button
          onClick={handleLocateGPS}
          disabled={isLocating}
          title="Centrar en mi ubicación en tiempo real"
          className={`h-9 px-3 rounded-2xl backdrop-blur-md flex items-center gap-1.5 shadow-md border text-[11px] font-black transition-all cursor-pointer ${
            liveGps
              ? "bg-emerald-600 text-white border-emerald-500"
              : "bg-white/95 hover:bg-white text-[#18181A] border-slate-200/80"
          }`}
        >
          <LocateFixed className={`w-3.5 h-3.5 ${isLocating ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">{liveGps ? "GPS en vivo" : "Mi GPS"}</span>
        </button>

        <button
          id="tour-register-plant"
          onClick={() => {
            const targetPos = avatarPos || liveGps;
            if (targetPos) {
              setTempPinCoord({ lat: targetPos.lat, lng: targetPos.lng });
            } else if (mapInstanceRef.current) {
              const center = mapInstanceRef.current.getCenter();
              setTempPinCoord({ lat: center.lat, lng: center.lng });
            } else {
              setTempPinCoord({ lat: -12.0651, lng: -75.2049 });
            }
          }}
          title="Registrar nueva planta"
          className="h-9 px-3 rounded-2xl bg-[#18181A] hover:bg-zinc-800 text-white shadow-md border border-white/15 text-[11px] font-black flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-emerald-400" />
          <span>Registrar Planta</span>
        </button>

        <button
          onClick={handleLocateGPS}
          disabled={isLocating}
          title="Hacer zoom en mi ubicación actual"
          className="w-9 h-9 rounded-2xl bg-white/95 backdrop-blur-md hover:bg-white text-[#18181A] flex items-center justify-center shadow-md border border-slate-200/80 transition-transform active:scale-90 cursor-pointer"
        >
          <Navigation className={`w-4 h-4 text-[#18181A] transform -rotate-45 ${isLocating ? "animate-pulse text-emerald-600" : ""}`} />
        </button>
      </div>

      {/* LEFT CONTROLS: Zoom (Below stacked mobile top bar) */}
      <div className="absolute top-26 sm:top-20 left-3 sm:left-4 z-20 flex flex-col gap-2">
        <div className="flex flex-col gap-0.5 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-md p-1">
          <button
            onClick={handleZoomIn}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl hover:bg-slate-100 text-[#18181A] font-black flex items-center justify-center text-base active:scale-90 transition-transform"
            aria-label="Acercar mapa"
          >
            <Plus className="w-4 h-4" />
          </button>
          <div className="h-[1px] bg-slate-200 mx-1" />
          <button
            onClick={handleZoomOut}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl hover:bg-slate-100 text-[#18181A] font-black flex items-center justify-center text-base active:scale-90 transition-transform"
            aria-label="Alejar mapa"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* BANNER INFERIOR ESTILO TOOLTIP NEGRO (#18181A) + ESTADO OFFLINE/PWA */}
      <div className="absolute bottom-3 left-3.5 sm:bottom-3.5 sm:left-4 z-20 flex flex-wrap items-center gap-2 max-w-[90%]">
        <div className="bg-[#18181A] text-white text-[11px] font-extrabold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-2 select-none">
          <span className="w-2 h-2 rounded-full bg-[#4ADE80] shrink-0" />
          <span className="truncate">{HUANCAYO_MISSIONS.length + approvedCommunityMissions.length + userCreatedPins.length} objetivos botánicos activos</span>
        </div>

        <button
          onClick={() => setShowRequestsModal(true)}
          className="bg-white/95 hover:bg-white text-[#18181A] text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg border border-slate-200 flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95"
        >
          <ClipboardList className="w-3.5 h-3.5 text-emerald-700" />
          <span>
            Mis Solicitudes ({submissionRequests.filter((r) => !currentUser || r.submittedByEmail === currentUser.email).length})
          </span>
        </button>

        <div
          className={`text-[10px] font-extrabold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 select-none ${
            isOnline ? "bg-emerald-950/90 text-emerald-300" : "bg-amber-500 text-[#18181A]"
          }`}
        >
          {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          <span>
            {isOnline
              ? pendingSyncCount > 0
                ? `Sincronizando (${pendingSyncCount})...`
                : "PWA Online"
              : `Modo Offline (${pendingSyncCount} en cola)`}
          </span>
          {pendingSyncCount > 0 && isOnline && <RefreshCw className="w-3 h-3 animate-spin" />}
        </div>

        {gpsError && (
          <div className="bg-rose-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-full shadow-lg">
            {gpsError}
          </div>
        )}
      </div>

      {/* TOAST DE CONFIRMACIÓN DE SOLICITUD */}
      {requestToast && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 bg-emerald-950 text-white text-xs font-bold px-4 py-2 rounded-full shadow-xl border border-emerald-500/40 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{requestToast}</span>
        </div>
      )}

      {/* FORMULARIO: ENVIAR SOLICITUD AL ADMIN */}
      {tempPinCoord && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 bg-white/98 backdrop-blur-md rounded-3xl border border-[#E4E3D5] shadow-2xl p-5 max-w-sm w-full mx-4 animate-in zoom-in-95 duration-200 max-h-[88%] overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-[#E4E3D5] mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-[#E7F4E4] rounded-xl text-[#3E7E36]">
                <Leaf className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-black font-heading text-[#202B1D] leading-tight">
                  Enviar Solicitud en Campo
                </h4>
                <p className="text-[10px] text-[#5C6856]">
                  Será revisada por el administrador para crear una misión global
                </p>
              </div>
            </div>
            <button
              onClick={() => setTempPinCoord(null)}
              className="text-stone-400 hover:text-stone-700 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] text-[#5C6856] mb-3">
            Coordenadas: <strong>{tempPinCoord.lat.toFixed(4)}, {tempPinCoord.lng.toFixed(4)}</strong>
          </p>

          <div className="space-y-3 mb-4">
            <div>
              <label className="text-[11px] font-bold text-[#202B1D] block mb-1.5">
                ¿Qué deseas reportar en esta ubicación?
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setRequestType("new_plant")}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-[10px] font-bold transition-all cursor-pointer ${
                    requestType === "new_plant"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-800 shadow-xs"
                      : "bg-[#FAF9F3] border-[#E4E3D5] text-[#5C6856] hover:bg-stone-100"
                  }`}
                >
                  <Leaf className="w-3.5 h-3.5" />
                  <span>Nueva Planta</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRequestType("urgent_watering")}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-[10px] font-bold transition-all cursor-pointer ${
                    requestType === "urgent_watering"
                      ? "bg-amber-50 border-amber-500 text-amber-800 shadow-xs"
                      : "bg-[#FAF9F3] border-[#E4E3D5] text-[#5C6856] hover:bg-stone-100"
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>Riego Urgente</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRequestType("care_task")}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-[10px] font-bold transition-all cursor-pointer ${
                    requestType === "care_task"
                      ? "bg-sky-50 border-sky-500 text-sky-800 shadow-xs"
                      : "bg-[#FAF9F3] border-[#E4E3D5] text-[#5C6856] hover:bg-stone-100"
                  }`}
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Tarea Cuidado</span>
                </button>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#202B1D] block mb-1">
                {requestType === "new_plant"
                  ? "Nombre de la planta o especie"
                  : requestType === "urgent_watering"
                  ? "Planta que necesita riego urgente"
                  : "Planta y tarea requerida (poda, tutor, abono)"}
              </label>
              <input
                type="text"
                placeholder={
                  requestType === "new_plant"
                    ? "Ej: Quinual joven, Retama..."
                    : requestType === "urgent_watering"
                    ? "Ej: Colle seco en parque..."
                    : "Ej: Quinual requiere poda / medición"
                }
                value={newPinName}
                onChange={(e) => setNewPinName(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-[#E4E3D5] bg-[#FAF9F3] focus:outline-none focus:ring-2 focus:ring-[#3E7E36]"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#202B1D] block mb-1">
                Zona / Referencia
              </label>
              <input
                type="text"
                placeholder="Ej: Cerrito de la Libertad, Torre Torre..."
                value={zoneReference}
                onChange={(e) => setZoneReference(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-[#E4E3D5] bg-[#FAF9F3] focus:outline-none focus:ring-2 focus:ring-[#3E7E36]"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#202B1D] block mb-1">
                Notas / Usos tradicionales
              </label>
              <input
                type="text"
                placeholder="Ej: Uso medicinal en infusión, cerca al sendero..."
                value={newPinDesc}
                onChange={(e) => setNewPinDesc(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-[#E4E3D5] bg-[#FAF9F3] focus:outline-none focus:ring-2 focus:ring-[#3E7E36]"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#202B1D] block mb-1">
                Evidencia fotográfica (opcional)
              </label>
              <label className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl border border-dashed border-[#3E7E36]/40 bg-[#FAF9F3] hover:bg-[#E7F4E4]/50 text-[11px] font-bold text-[#3E7E36] cursor-pointer">
                <Camera className="w-3.5 h-3.5" />
                <span>{newPinPhoto ? "Foto adjuntada ✓ (cambiar)" : "Adjuntar foto de campo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === "string") setNewPinPhoto(reader.result);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setTempPinCoord(null)}
              className="px-3 py-2 text-xs font-bold text-[#5C6856] hover:bg-stone-100 rounded-xl"
            >
              Cancelar
            </button>
            <button
              onClick={handleSaveCustomPin}
              disabled={!newPinName.trim()}
              className="px-4 py-2 text-xs font-black font-heading text-white bg-[#3E7E36] hover:bg-[#2E6228] disabled:opacity-50 rounded-xl shadow-xs active:scale-95 transition-transform cursor-pointer"
            >
              Enviar Reporte (+40 pts)
            </button>
          </div>
        </div>
      )}

      {/* MODAL: MIS SOLICITUDES ENVIADAS */}
      {showRequestsModal && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 bg-white/98 backdrop-blur-md rounded-3xl border border-[#E4E3D5] shadow-2xl p-5 max-w-md w-full mx-4 max-h-[82%] flex flex-col animate-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-[#E4E3D5] mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-50 rounded-xl text-emerald-700">
                <ClipboardList className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-black font-heading text-[#202B1D]">
                  Mis Solicitudes de Mapeo
                </h4>
                <p className="text-[10px] text-[#5C6856]">
                  Estado de tus reportes revisados por el administrador
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowRequestsModal(false)}
              className="text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {submissionRequests.filter((r) => !currentUser || r.submittedByEmail === currentUser.email).length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">
                Aún no has enviado solicitudes. Arrastra tu avatar por el mapa o toca{" "}
                <strong className="text-emerald-700">+ Registrar Planta</strong> para reportar una especie o tarea.
              </div>
            ) : (
              submissionRequests
                .filter((r) => !currentUser || r.submittedByEmail === currentUser.email)
                .map((req) => (
                  <div
                    key={req.id}
                    className="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-start justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                          {req.requestType === "urgent_watering"
                            ? "💧 Riego Urgente"
                            : req.requestType === "care_task"
                            ? "📏 Tarea Cuidado"
                            : "🌱 Nueva Planta"}
                        </span>
                      </div>
                      <h5 className="text-xs font-black text-slate-900 truncate">{req.name}</h5>
                      <p className="text-[11px] text-slate-600 line-clamp-2">{req.description}</p>
                    </div>
                    <span
                      className={`shrink-0 text-[10px] font-black px-2.5 py-1 rounded-full flex items-center gap-1 ${
                        req.status === "official"
                          ? "bg-emerald-100 text-emerald-800"
                          : req.status === "assigned"
                          ? "bg-sky-100 text-sky-800"
                          : req.status === "rejected"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {req.status === "official" && <CheckCircle2 className="w-3 h-3" />}
                      {req.status === "rejected" && <XCircle className="w-3 h-3" />}
                      {(req.status === "pending" || req.status === "assigned") && (
                        <Clock className="w-3 h-3" />
                      )}
                      <span>
                        {req.status === "official"
                          ? "Oficial (+150 pts)"
                          : req.status === "assigned"
                          ? "Inspección asignada"
                          : req.status === "rejected"
                          ? "Observada"
                          : "En revisión"}
                      </span>
                    </span>
                  </div>
                ))
            )}
          </div>
        </div>
      )}

      {/* POPUP INFORMATIVO DEL PIN SELECCIONADO */}
      {selectedMarker && (
        <div className="absolute bottom-4 right-4 left-4 sm:left-auto sm:w-88 z-30 bg-white/98 backdrop-blur-md rounded-3xl border border-[#E4E3D5] shadow-2xl p-4 animate-in slide-in-from-bottom-3 duration-200">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2.5">
              <div className="w-12 h-12 rounded-2xl overflow-hidden border border-[#E4E3D5] shrink-0 bg-[#FAF9F3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedMarker.imageUrl}
                  alt={selectedMarker.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase text-[#52A447] tracking-wider">
                  {selectedMarker.category}
                </span>
                <h4 className="text-sm font-black font-heading text-[#202B1D] leading-tight">
                  {selectedMarker.name}
                </h4>
                <span className="text-[10px] italic text-[#5C6856]">
                  {selectedMarker.scientificName}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedMarker(null)}
              className="text-stone-400 hover:text-stone-700 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-[#5C6856] leading-relaxed my-2">
            {selectedMarker.description}
          </p>

          {(selectedMarker.curationStatus === "pending" ||
            selectedMarker.curationStatus === "assigned") && (
            <div className="mb-2.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-extrabold text-amber-900 flex items-center justify-between gap-2">
              <span>
                {selectedMarker.curationStatus === "assigned"
                  ? `🔍 Inspección asignada (${selectedMarker.assignedInspector || "Equipo BioWanka"})`
                  : "⏳ Pendiente de verificación oficial"}
              </span>
            </div>
          )}

          {selectedMarker.discoveredBy && (
            <div className="mb-2.5 px-3 py-2 rounded-xl bg-[#F8F2DC]/80 border border-amber-300/80 text-[11px] font-black text-[#78350F]">
              🏅 Descubierto por: {selectedMarker.discoveredBy} ·{" "}
              {selectedMarker.discoveredByInstitution || "Comunidad BioWanka"}
            </div>
          )}

          <div className="bg-[#FAF9F3] p-2.5 rounded-2xl border border-[#E4E3D5] mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <MapPinIcon className="w-3.5 h-3.5 text-[#3E7E36] shrink-0" />
              <span className="text-[11px] font-bold text-[#202B1D] truncate">
                {selectedMarker.location}
              </span>
            </div>
            {liveGps && selectedMarker.type !== "player" && (
              <span className="text-[10px] font-black text-[#3E7E36] bg-[#E7F4E4] px-2 py-0.5 rounded-full shrink-0">
                {Math.round(
                  getDistanceMeters(liveGps.lat, liveGps.lng, selectedMarker.lat, selectedMarker.lng)
                )} m
              </span>
            )}
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-[#E4E3D5]/70">
            {selectedMarker.points > 0 ? (
              <span className="text-xs font-black text-[#52A447]">
                +{selectedMarker.points} pts verificables
              </span>
            ) : (
              <span className="text-xs font-bold text-[#5C6856]">
                Tu posición en Huancayo
              </span>
            )}

            {selectedMarker.points > 0 && (
              <button
                onClick={() => handleStartVerification(selectedMarker)}
                className={`px-4 py-2 rounded-xl text-xs font-black font-heading shadow-xs flex items-center gap-1.5 transition-all active:scale-95 ${isObjectiveCompleted(selectedMarker.id)
                  ? "bg-[#E7F4E4] text-[#3E7E36] cursor-default"
                  : "bg-[#3E7E36] hover:bg-[#2E6228] text-white"
                  }`}
              >
                {isObjectiveCompleted(selectedMarker.id) ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verificado (+{selectedMarker.points} pts)</span>
                  </>
                ) : (
                  <>
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>Verificar Misión</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* MODAL GLOBAL DE VERIFICACIÓN (Z-INDEX 99999) */}
      {verifyingMarker && (
        <VerificationModal
          isOpen={Boolean(verifyingMarker)}
          onClose={() => setVerifyingMarker(null)}
          objective={{
            id: verifyingMarker.id,
            title: verifyingMarker.name,
            description: verifyingMarker.description,
            points: verifyingMarker.points,
            expectedCode: verifyingMarker.expectedCode || "BIOWANKA",
            coords: { lat: verifyingMarker.lat, lng: verifyingMarker.lng },
            plantId: verifyingMarker.plantId,
            question: verifyingMarker.question,
          }}
          onSuccess={(method) => {
            verifyAndCompleteObjective(
              verifyingMarker.id,
              verifyingMarker.name,
              verifyingMarker.points,
              method,
              verifyingMarker.plantId
            );
          }}
        />
      )}

    </div>
  );
};
