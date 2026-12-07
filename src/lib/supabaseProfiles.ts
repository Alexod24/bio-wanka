import type { CompletedObjective, UserAccount, UserStats, PlantSubmissionRequest } from "@/context/GameContext";

function getSupabaseConfig(): { url: string; key: string } | null {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!rawUrl || !key) return null;

  try {
    const parsed = new URL(rawUrl);
    if (!parsed.hostname.includes("supabase")) return null;
    return { url: `${parsed.protocol}//${parsed.host}`, key };
  } catch {
    return null;
  }
}

export interface SupabaseExplorerRow {
  email: string;
  name: string;
  school: string;
  city: string;
  avatar_url: string;
  role: "admin" | "user";
  password?: string;
  points: number;
  level: number;
  level_name: string;
  known_plants_count: number;
  completed_missions_count: number;
  discovered_plant_ids: string[];
  completed_objectives: Record<string, CompletedObjective>;
  updated_at?: string;
}

export async function fetchAllExplorerProfiles(): Promise<SupabaseExplorerRow[]> {
  const cfg = getSupabaseConfig();
  if (!cfg) return [];

  try {
    const res = await fetch(`${cfg.url}/rest/v1/explorer_profiles?select=*`, {
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
      },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? (data as SupabaseExplorerRow[]) : [];
  } catch {
    return [];
  }
}

export async function upsertExplorerProfile(params: {
  account: UserAccount;
  password?: string;
  stats: UserStats;
}): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg || !params.account.email) return false;

  try {
    const payload: Record<string, unknown> = {
      email: params.account.email.toLowerCase(),
      name: params.account.name,
      school: params.account.school || "Explorador Independiente - Huancayo",
      city: params.account.city || "Huancayo, Junín",
      avatar_url: params.account.avatarUrl || "/assets/avatar-default.svg",
      role: params.account.role === "admin" ? "admin" : "user",
      points: params.stats.points,
      level: params.stats.level,
      level_name: params.stats.levelName,
      known_plants_count: params.stats.knownPlantsCount,
      completed_missions_count: params.stats.completedMissionsCount,
      discovered_plant_ids: params.stats.discoveredPlantIds || [],
      completed_objectives: params.stats.completedObjectives || {},
      updated_at: new Date().toISOString(),
    };
    if (params.password !== undefined) {
      payload.password = params.password;
    }

    const res = await fetch(`${cfg.url}/rest/v1/explorer_profiles`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchAllPlantRequests(): Promise<PlantSubmissionRequest[]> {
  const cfg = getSupabaseConfig();
  if (!cfg) return [];

  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/plant_requests?select=*&order=created_at.desc`,
      {
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${cfg.key}`,
        },
        cache: "no-store",
      }
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as Array<Record<string, unknown>>;
    if (!Array.isArray(rows)) return [];

    return rows.map((r) => ({
      id: String(r.id),
      requestType: (r.request_type as PlantSubmissionRequest["requestType"]) || "new_plant",
      missionCategory: (r.mission_category as PlantSubmissionRequest["missionCategory"]) || "mapeo",
      name: String(r.name || ""),
      scientificName: String(r.scientific_name || "Especie por confirmar"),
      description: String(r.description || ""),
      zoneReference: r.zone_reference ? String(r.zone_reference) : undefined,
      traditionalUses: r.traditional_uses ? String(r.traditional_uses) : undefined,
      location: String(r.location || "Valle del Mantaro, Huancayo"),
      lat: Number(r.lat),
      lng: Number(r.lng),
      points: Number(r.points || 40),
      photoUrl: String(r.photo_url || "/assets/cantuta-mission.jpg"),
      submittedByName: String(r.submitted_by_name || "Explorador BioWanka"),
      submittedByEmail: String(r.submitted_by_email || ""),
      discoveredBy: String(r.discovered_by || r.submitted_by_name || "Explorador BioWanka"),
      discoveredByInstitution: String(
        r.discovered_by_institution || "Comunidad BioWanka"
      ),
      createdAt: String(r.created_at || new Date().toISOString()),
      status: (r.status as PlantSubmissionRequest["status"]) || "pending",
      assignedInspector: r.assigned_inspector ? String(r.assigned_inspector) : undefined,
      assignedAt: r.assigned_at ? String(r.assigned_at) : undefined,
      botanicalFamily: r.botanical_family ? String(r.botanical_family) : undefined,
      assignedQrCode: r.assigned_qr_code ? String(r.assigned_qr_code) : undefined,
      rejectionReason: r.rejection_reason ? String(r.rejection_reason) : undefined,
    }));
  } catch {
    return [];
  }
}

export async function upsertPlantRequestToCloud(
  req: PlantSubmissionRequest
): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg) return false;

  try {
    const res = await fetch(`${cfg.url}/rest/v1/plant_requests`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({
        id: req.id,
        request_type: req.requestType,
        mission_category: req.missionCategory,
        name: req.name,
        scientific_name: req.scientificName,
        description: req.description,
        zone_reference: req.zoneReference || null,
        traditional_uses: req.traditionalUses || null,
        location: req.location,
        lat: req.lat,
        lng: req.lng,
        points: req.points,
        photo_url: req.photoUrl,
        submitted_by_name: req.submittedByName,
        submitted_by_email: req.submittedByEmail,
        discovered_by: req.discoveredBy,
        discovered_by_institution: req.discoveredByInstitution,
        status: req.status,
        assigned_inspector: req.assignedInspector || null,
        assigned_at: req.assignedAt || null,
        botanical_family: req.botanicalFamily || null,
        assigned_qr_code: req.assignedQrCode || null,
        rejection_reason: req.rejectionReason || null,
        created_at: req.createdAt,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
