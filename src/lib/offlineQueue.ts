export interface OfflineSightingRecord {
  id: string;
  name: string;
  scientificName: string;
  category: string;
  description: string;
  location: string;
  lat: number;
  lng: number;
  type: "plant";
  points: number;
  imageUrl: string;
  expectedCode: string;
  photoDataUrl?: string;
  createdAt: string;
  synced: boolean;
}

const DB_NAME = "biowanka_offline_db";
const STORE_NAME = "pending_sightings";
const LOCAL_PINS_KEY = "biowanka_custom_pins";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB no disponible"));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function loadSavedCustomPins(): OfflineSightingRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_PINS_KEY);
    return raw ? (JSON.parse(raw) as OfflineSightingRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomPinsLocally(pins: OfflineSightingRecord[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_PINS_KEY, JSON.stringify(pins));
  } catch {
    // ignore storage quota
  }
}

export async function queueOfflineRecord(record: OfflineSightingRecord): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback already persisted in localStorage
  }
}

export async function getPendingOfflineCount(): Promise<number> {
  try {
    const db = await openDB();
    return await new Promise<number>((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).count();
      req.onsuccess = () => resolve(req.result || 0);
      req.onerror = () => resolve(0);
    });
  } catch {
    return 0;
  }
}

function getCleanSupabaseBaseUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!raw) return null;
  return raw.trim().replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
}

/**
 * Descarga todos los avistamientos registrados en la nube (Supabase) para mostrarlos en el mapa compartido.
 */
export async function fetchCloudSightings(): Promise<OfflineSightingRecord[]> {
  const supabaseUrl = getCleanSupabaseBaseUrl();
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseKey) return [];
  if (typeof navigator !== "undefined" && !navigator.onLine) return [];

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/plant_sightings?select=*&order=created_at.desc&limit=100`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      }
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as Array<{
      id: string;
      name: string;
      scientific_name?: string;
      description?: string;
      location?: string;
      lat: number;
      lng: number;
      photo_url?: string;
      created_at?: string;
    }>;

    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      scientificName: r.scientific_name || "Especie registrada por la comunidad",
      category: "Planta Comunitaria",
      description: r.description || "Avistamiento verificado en el Valle del Mantaro.",
      location: r.location || `Lat: ${Number(r.lat).toFixed(4)}, Lng: ${Number(r.lng).toFixed(4)}`,
      lat: Number(r.lat),
      lng: Number(r.lng),
      type: "plant",
      points: 25,
      imageUrl: r.photo_url || "/assets/cantuta-mission.jpg",
      expectedCode: "BIOWANKA",
      createdAt: r.created_at || new Date().toISOString(),
      synced: true,
    }));
  } catch {
    return [];
  }
}

/**
 * Envía un registro a Supabase REST si está configurado en variables de entorno,
 * o lo marca como sincronizado en el almacenamiento local/IndexedDB.
 */
async function uploadToCloudIfConfigured(record: OfflineSightingRecord): Promise<void> {
  const supabaseUrl = getCleanSupabaseBaseUrl();
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (supabaseUrl && supabaseKey) {
    await fetch(`${supabaseUrl}/rest/v1/plant_sightings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        id: record.id,
        name: record.name,
        scientific_name: record.scientificName,
        description: record.description,
        location: record.location,
        lat: record.lat,
        lng: record.lng,
        photo_url: record.photoDataUrl || record.imageUrl,
        created_at: record.createdAt,
      }),
    });
  }
}

export async function syncPendingOfflineRecords(): Promise<number> {
  if (typeof navigator !== "undefined" && !navigator.onLine) return 0;

  try {
    const db = await openDB();
    const items: OfflineSightingRecord[] = await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as OfflineSightingRecord[]) || []);
      req.onerror = () => resolve([]);
    });

    if (items.length === 0) return 0;

    let syncedCount = 0;
    const saved = loadSavedCustomPins();

    for (const item of items) {
      try {
        await uploadToCloudIfConfigured(item);
        const delTx = db.transaction(STORE_NAME, "readwrite");
        delTx.objectStore(STORE_NAME).delete(item.id);
        syncedCount++;

        const idx = saved.findIndex((p) => p.id === item.id);
        if (idx >= 0) {
          saved[idx] = { ...saved[idx], synced: true };
        }
      } catch {
        // Keep in IndexedDB for next retry
      }
    }

    saveCustomPinsLocally(saved);
    return syncedCount;
  } catch {
    return 0;
  }
}
