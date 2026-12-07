export interface GPSPosition {
  lat: number;
  lng: number;
  accuracy: number;
}

/**
 * Calcula la distancia en metros entre dos coordenadas usando la fórmula de Haversine.
 */
export function getDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Radio de la Tierra en metros
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Obtiene la ubicación GPS real del dispositivo usando navigator.geolocation.
 */
export function getCurrentGPS(): Promise<GPSPosition> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      reject(new Error("Tu navegador no soporta geolocalización GPS."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
        }),
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new Error("Permiso de ubicación GPS denegado."));
        } else if (err.code === err.TIMEOUT) {
          reject(new Error("Tiempo de espera agotado al obtener señal GPS."));
        } else {
          reject(new Error("No se pudo determinar tu ubicación GPS."));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 15000,
      }
    );
  });
}

/**
 * Escucha la ubicación GPS en tiempo real (watchPosition) para mover el marcador del usuario automáticamente.
 */
export function watchCurrentGPS(
  onUpdate: (pos: GPSPosition) => void,
  onError?: (err: Error) => void
): () => void {
  if (typeof window === "undefined" || !navigator.geolocation) {
    onError?.(new Error("Tu navegador no soporta geolocalización GPS."));
    return () => {};
  }

  const watchId = navigator.geolocation.watchPosition(
    (pos) => {
      onUpdate({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: Math.round(pos.coords.accuracy),
      });
    },
    (err) => {
      if (err.code === err.PERMISSION_DENIED) {
        onError?.(new Error("Permiso de ubicación GPS denegado."));
      } else {
        onError?.(new Error("Señal GPS intermitente."));
      }
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 5000,
    }
  );

  return () => {
    navigator.geolocation.clearWatch(watchId);
  };
}
