"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import confetti from "canvas-confetti";

import { type MissionCategory, type PlantMarkerData } from "@/data/mapMissions";
import {
  fetchAllExplorerProfiles,
  upsertExplorerProfile,
  fetchAllPlantRequests,
  upsertPlantRequestToCloud,
} from "@/lib/supabaseProfiles";

export interface UserAccount {
  name: string;
  email: string;
  school: string;
  city: string;
  avatarUrl: string;
  role?: "admin" | "user";
}

export interface PlantSubmissionRequest {
  id: string;
  requestType: "new_plant" | "urgent_watering" | "care_task";
  missionCategory: MissionCategory;
  name: string;
  scientificName: string;
  description: string;
  zoneReference?: string;
  traditionalUses?: string;
  location: string;
  lat: number;
  lng: number;
  points: number;
  photoUrl: string;
  submittedByName: string;
  submittedByEmail: string;
  discoveredBy: string;
  discoveredByInstitution: string;
  createdAt: string;
  status: "pending" | "assigned" | "official" | "rejected";
  assignedInspector?: string;
  assignedAt?: string;
  botanicalFamily?: string;
  assignedQrCode?: string;
  rejectionReason?: string;
}

const INITIAL_SUBMISSION_REQUESTS: PlantSubmissionRequest[] = [
  {
    id: "req-demo-taya-01",
    requestType: "new_plant",
    missionCategory: "mapeo",
    name: "Taya / Tara Andina",
    scientificName: "Caesalpinia spinosa (por confirmar)",
    description:
      "Árbol nativo joven con vainas rojizas encontrado cerca al mirador del Cerrito de la Libertad.",
    zoneReference: "Cerrito de la Libertad · Mirador Norte",
    traditionalUses:
      "Uso medicinal tradicional para gárgaras y tinte natural de fibra andina.",
    location: "Cerrito de la Libertad · Mirador Norte (-12.0632, -75.1988)",
    lat: -12.0632,
    lng: -75.1988,
    points: 40,
    photoUrl: "/assets/quinual.jpg",
    submittedByName: "Lucía Paredes",
    submittedByEmail: "lucia.paredes@uncp.edu.pe",
    discoveredBy: "Lucía Paredes",
    discoveredByInstitution: "UNCP · Huancayo",
    createdAt: "2026-12-07T07:15:00.000Z",
    status: "pending",
  },
];

export const DEFAULT_CREDENTIALS = {
  email: "geraldine@biowanka.edu.pe",
  password: "wanka",
};

export const DEFAULT_AVATAR_URL = "/assets/avatar-default.svg";

export interface CommunityAccountSummary {
  name: string;
  email: string;
  school: string;
  city: string;
  avatarUrl: string;
  role: "admin" | "user";
  stats: UserStats;
}

export const DEFAULT_USER: UserAccount = {
  name: "Geraldine Huamán",
  email: "geraldine@biowanka.edu.pe",
  school: "Colegio Santa Isabel - Huancayo",
  city: "Huancayo, Junín",
  avatarUrl: "/assets/avatar-geraldine.png",
  role: "admin",
};

export interface CompletedObjective {
  id: string;
  name: string;
  completedAt: string;
  pointsEarned: number;
  verificationMethod: "code" | "photo" | "quiz" | "qr";
  notes?: string;
}

export interface UserStats {
  points: number;
  maxPoints: number;
  level: number;
  levelName: string;
  knownPlantsCount: number;
  completedMissionsCount: number;
  completedObjectives: Record<string, CompletedObjective>;
  discoveredPlantIds: string[];
}

interface GameContextType {
  // Auth state
  isAuthenticated: boolean;
  isAdmin: boolean;
  currentUser: UserAccount | null;
  login: (email: string, pass: string) => { success: boolean; error?: string };
  register: (data: {
    name: string;
    email: string;
    password: string;
    school?: string;
  }) => { success: boolean; error?: string };
  logout: () => void;
  updateAvatar: (newAvatarUrl: string) => void;
  communityAccounts: CommunityAccountSummary[];

  // Gamification state
  stats: UserStats;
  verifyAndCompleteObjective: (
    objectiveId: string,
    title: string,
    points: number,
    method: "code" | "photo" | "quiz" | "qr",
    plantId?: string
  ) => boolean;
  isObjectiveCompleted: (id: string) => boolean;
  resetProgress: () => void;

  // Community Submissions & Admin Moderation
  submissionRequests: PlantSubmissionRequest[];
  approvedCommunityMissions: PlantMarkerData[];
  submitPlantRequest: (
    req: Omit<
      PlantSubmissionRequest,
      | "id"
      | "submittedByName"
      | "submittedByEmail"
      | "discoveredBy"
      | "discoveredByInstitution"
      | "createdAt"
      | "status"
    >
  ) => PlantSubmissionRequest;
  assignFieldVerification: (requestId: string, inspectorName: string) => void;
  approveOfficialPlant: (
    requestId: string,
    curation: { scientificName: string; botanicalFamily: string; qrCode: string }
  ) => void;
  rejectPlantRequest: (requestId: string, reason: string) => void;
  reviewPlantRequest: (requestId: string, decision: "approved" | "rejected") => void;
}

interface StoredAccountEntry {
  account: UserAccount;
  password: string;
  stats: UserStats;
}

const ACCOUNTS_STORAGE_KEY = "biowanka_accounts";
const POINTS_RESET_MIGRATION_KEY = "biowanka_points_reset_v1";

function normalizeNonAdminAvatar(account: UserAccount): UserAccount {
  const isDefaultAdmin =
    account.email?.toLowerCase() === DEFAULT_CREDENTIALS.email.toLowerCase() ||
    account.role === "admin";
  if (
    !isDefaultAdmin &&
    (!account.avatarUrl || account.avatarUrl === "/assets/avatar-geraldine.png")
  ) {
    return { ...account, avatarUrl: DEFAULT_AVATAR_URL };
  }
  return account;
}

function loadStoredAccounts(): Record<string, StoredAccountEntry> {
  const seed: Record<string, StoredAccountEntry> = {
    [DEFAULT_CREDENTIALS.email.toLowerCase()]: {
      account: DEFAULT_USER,
      password: DEFAULT_CREDENTIALS.password,
      stats: INITIAL_STATS,
    },
  };
  if (typeof window === "undefined") return seed;
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    const needsGlobalReset =
      localStorage.getItem(POINTS_RESET_MIGRATION_KEY) !== "done";

    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, StoredAccountEntry>;
      const merged = { ...seed, ...parsed };
      let changed = false;
      Object.keys(merged).forEach((key) => {
        const normalized = normalizeNonAdminAvatar(merged[key].account);
        if (normalized !== merged[key].account) {
          merged[key] = { ...merged[key], account: normalized };
          changed = true;
        }
        if (needsGlobalReset) {
          merged[key] = { ...merged[key], stats: INITIAL_STATS };
          changed = true;
        }
      });
      if (needsGlobalReset) {
        localStorage.removeItem("biowanka_stats");
        localStorage.setItem(POINTS_RESET_MIGRATION_KEY, "done");
      }
      if (changed) {
        localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(merged));
      }
      return merged;
    } else if (needsGlobalReset) {
      localStorage.removeItem("biowanka_stats");
      localStorage.setItem(POINTS_RESET_MIGRATION_KEY, "done");
    }
  } catch {
    // fallback to seed
  }
  return seed;
}

function saveStoredAccounts(accounts: Record<string, StoredAccountEntry>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // ignore quota errors
  }
}

const INITIAL_STATS: UserStats = {
  points: 0,
  maxPoints: 300,
  level: 0,
  levelName: "Semilla Dormida",
  knownPlantsCount: 0,
  completedMissionsCount: 0,
  completedObjectives: {},
  discoveredPlantIds: [],
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("biowanka_auth") === "true";
    }
    return false;
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("biowanka_user");
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser) as UserAccount;
          const normalizedUser = normalizeNonAdminAvatar(parsedUser);
          if (normalizedUser !== parsedUser) {
            localStorage.setItem("biowanka_user", JSON.stringify(normalizedUser));
          }
          return normalizedUser;
        } catch {
          // ignore
        }
      }
    }
    return DEFAULT_USER;
  });

  // Game Stats
  const [stats, setStats] = useState<UserStats>(() => {
    if (typeof window !== "undefined") {
      if (localStorage.getItem(POINTS_RESET_MIGRATION_KEY) !== "done") {
        return INITIAL_STATS;
      }
      try {
        const saved = localStorage.getItem("biowanka_stats");
        if (saved) {
          return JSON.parse(saved);
        }
      } catch {
        // use initial
      }
    }
    return INITIAL_STATS;
  });

  useEffect(() => {
    try {
      localStorage.setItem("biowanka_stats", JSON.stringify(stats));
      if (isAuthenticated && currentUser?.email) {
        const accounts = loadStoredAccounts();
        const key = currentUser.email.toLowerCase();
        if (accounts[key]) {
          accounts[key] = { ...accounts[key], stats };
          saveStoredAccounts(accounts);
        }
        void upsertExplorerProfile({ account: currentUser, stats });
      }
    } catch {
      // ignore
    }
  }, [stats, isAuthenticated, currentUser]);

  const login = (email: string, pass: string): { success: boolean; error?: string } => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = pass.trim();

    const accounts = loadStoredAccounts();
    const found = accounts[cleanEmail];

    if (found && found.password === cleanPass) {
      setIsAuthenticated(true);
      setCurrentUser(found.account);
      setStats(found.stats || INITIAL_STATS);
      if (typeof window !== "undefined") {
        localStorage.setItem("biowanka_auth", "true");
        localStorage.setItem("biowanka_user", JSON.stringify(found.account));
        localStorage.setItem("biowanka_stats", JSON.stringify(found.stats || INITIAL_STATS));
      }
      return { success: true };
    }

    return {
      success: false,
      error: "Credenciales incorrectas. Verifica tu correo y contraseña o crea una cuenta gratis.",
    };
  };

  const register = (data: {
    name: string;
    email: string;
    password: string;
    school?: string;
  }): { success: boolean; error?: string } => {
    const cleanName = data.name.trim();
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanPass = data.password.trim();
    const cleanSchool = data.school?.trim() || "Explorador Independiente - Huancayo";

    if (cleanName.length < 2) {
      return { success: false, error: "Por favor ingresa tu nombre completo." };
    }
    if (!cleanEmail.includes("@")) {
      return { success: false, error: "Ingresa un correo electrónico válido." };
    }
    if (cleanPass.length < 4) {
      return { success: false, error: "La contraseña debe tener al menos 4 caracteres." };
    }

    const accounts = loadStoredAccounts();
    if (accounts[cleanEmail]) {
      return {
        success: false,
        error: "Este correo ya está registrado. Inicia sesión para ver tu puntaje.",
      };
    }

    const newAccount: UserAccount = {
      name: cleanName,
      email: cleanEmail,
      school: cleanSchool,
      city: "Huancayo, Junín",
      avatarUrl: DEFAULT_AVATAR_URL,
      role: "user",
    };

    accounts[cleanEmail] = {
      account: newAccount,
      password: cleanPass,
      stats: INITIAL_STATS,
    };
    saveStoredAccounts(accounts);
    setAccountsVersion((v) => v + 1);

    setIsAuthenticated(true);
    setCurrentUser(newAccount);
    setStats(INITIAL_STATS);

    if (typeof window !== "undefined") {
      localStorage.setItem("biowanka_auth", "true");
      localStorage.setItem("biowanka_user", JSON.stringify(newAccount));
      localStorage.setItem("biowanka_stats", JSON.stringify(INITIAL_STATS));
    }

    void upsertExplorerProfile({
      account: newAccount,
      password: cleanPass,
      stats: INITIAL_STATS,
    });

    return { success: true };
  };

  const [accountsVersion, setAccountsVersion] = useState(0);

  const updateAvatar = (newAvatarUrl: string) => {
    if (!currentUser) return;
    const updatedUser: UserAccount = { ...currentUser, avatarUrl: newAvatarUrl };
    setCurrentUser(updatedUser);
    if (typeof window !== "undefined") {
      localStorage.setItem("biowanka_user", JSON.stringify(updatedUser));
      const accounts = loadStoredAccounts();
      const key = currentUser.email.toLowerCase();
      if (accounts[key]) {
        accounts[key] = {
          ...accounts[key],
          account: { ...accounts[key].account, avatarUrl: newAvatarUrl },
        };
        saveStoredAccounts(accounts);
      }
      setAccountsVersion((v) => v + 1);
    }
    void upsertExplorerProfile({ account: updatedUser, stats });
  };

  const communityAccounts: CommunityAccountSummary[] = React.useMemo(() => {
    const accounts = loadStoredAccounts();
    return Object.values(accounts).map((entry) => {
      const isMe =
        isAuthenticated &&
        currentUser?.email?.toLowerCase() === entry.account.email.toLowerCase();
      return {
        name: entry.account.name,
        email: entry.account.email,
        school: entry.account.school || "Explorador Independiente - Huancayo",
        city: entry.account.city || "Huancayo, Junín",
        avatarUrl: isMe
          ? currentUser?.avatarUrl || entry.account.avatarUrl || DEFAULT_AVATAR_URL
          : entry.account.avatarUrl || DEFAULT_AVATAR_URL,
        role: entry.account.role === "admin" ? "admin" : "user",
        stats: isMe ? stats : entry.stats || INITIAL_STATS,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountsVersion, isAuthenticated, currentUser, stats]);

  const logout = () => {
    setIsAuthenticated(false);
    if (typeof window !== "undefined") {
      localStorage.removeItem("biowanka_auth");
    }
  };

  const calculateLevel = (points: number): { level: number; name: string } => {
    if (points <= 0) return { level: 0, name: "Semilla Dormida" };
    if (points >= 300) return { level: 5, name: "Árbol Maestro del Mantaro" };
    if (points >= 200) return { level: 4, name: "Guardián Ancestral" };
    if (points >= 120) return { level: 3, name: "Quinual en Flor" };
    if (points >= 50) return { level: 2, name: "Árbol de la Sabiduría" };
    return { level: 1, name: "Brote Despierto" };
  };

  const verifyAndCompleteObjective = (
    objectiveId: string,
    title: string,
    points: number,
    method: "code" | "photo" | "quiz" | "qr",
    plantId?: string
  ): boolean => {
    if (stats.completedObjectives[objectiveId]) {
      return false;
    }

    const newPoints = stats.points + points;
    const { level, name } = calculateLevel(newPoints);

    const updatedDiscovered = plantId && !stats.discoveredPlantIds.includes(plantId)
      ? [...stats.discoveredPlantIds, plantId]
      : stats.discoveredPlantIds;

    const newObjective: CompletedObjective = {
      id: objectiveId,
      name: title,
      completedAt: new Date().toISOString(),
      pointsEarned: points,
      verificationMethod: method,
    };

    setStats((prev) => ({
      ...prev,
      points: newPoints,
      level,
      levelName: name,
      knownPlantsCount: updatedDiscovered.length,
      completedMissionsCount: prev.completedMissionsCount + 1,
      completedObjectives: {
        ...prev.completedObjectives,
        [objectiveId]: newObjective,
      },
      discoveredPlantIds: updatedDiscovered,
    }));

    confetti({
      particleCount: 65,
      spread: 75,
      origin: { y: 0.6 },
      colors: ["#3E7E36", "#52A447", "#E6A728", "#865DFF"],
    });

    return true;
  };

  const isObjectiveCompleted = (id: string): boolean => {
    return Boolean(stats.completedObjectives[id]);
  };

  const resetProgress = () => {
    setStats(INITIAL_STATS);
    if (typeof window !== "undefined") {
      localStorage.removeItem("biowanka_stats");
      if (currentUser?.email) {
        const accounts = loadStoredAccounts();
        const key = currentUser.email.toLowerCase();
        if (accounts[key]) {
          accounts[key] = { ...accounts[key], stats: INITIAL_STATS };
          saveStoredAccounts(accounts);
        }
      }
    }
  };

  const isAdmin =
    currentUser?.role === "admin" ||
    currentUser?.email?.toLowerCase() === DEFAULT_CREDENTIALS.email.toLowerCase();

  // Community Requests & Approved Missions (persisted in localStorage)
  const [submissionRequests, setSubmissionRequests] = useState<PlantSubmissionRequest[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("biowanka_requests");
        if (raw) {
          const parsed = JSON.parse(raw) as PlantSubmissionRequest[];
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // ignore
      }
    }
    return INITIAL_SUBMISSION_REQUESTS;
  });

  const [approvedCommunityMissions, setApprovedCommunityMissions] = useState<PlantMarkerData[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("biowanka_approved_missions");
        if (raw) return JSON.parse(raw) as PlantMarkerData[];
      } catch {
        // ignore
      }
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem("biowanka_requests", JSON.stringify(submissionRequests));
    } catch {
      // ignore
    }
  }, [submissionRequests]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "biowanka_approved_missions",
        JSON.stringify(approvedCommunityMissions)
      );
    } catch {
      // ignore
    }
  }, [approvedCommunityMissions]);

  const awardBonusPoints = (targetEmail: string | undefined, bonusPoints: number) => {
    const cleanTarget = targetEmail?.toLowerCase();
    const isCurrentLoggedUser =
      cleanTarget && currentUser?.email?.toLowerCase() === cleanTarget;

    if (isCurrentLoggedUser || !cleanTarget) {
      setStats((prev) => {
        const nextPoints = prev.points + bonusPoints;
        const { level, name } = calculateLevel(nextPoints);
        return {
          ...prev,
          points: nextPoints,
          level,
          levelName: name,
        };
      });
    }

    if (typeof window !== "undefined" && cleanTarget) {
      const accounts = loadStoredAccounts();
      if (accounts[cleanTarget]) {
        const existingStats = accounts[cleanTarget].stats || INITIAL_STATS;
        const nextPoints = existingStats.points + bonusPoints;
        const { level, name } = calculateLevel(nextPoints);
        const updatedTargetStats: UserStats = {
          ...existingStats,
          points: nextPoints,
          level,
          levelName: name,
        };
        accounts[cleanTarget] = {
          ...accounts[cleanTarget],
          stats: updatedTargetStats,
        };
        saveStoredAccounts(accounts);
        setAccountsVersion((v) => v + 1);
        void upsertExplorerProfile({
          account: accounts[cleanTarget].account,
          stats: updatedTargetStats,
        });
      }
    }
  };

  const submitPlantRequest = (
    req: Omit<
      PlantSubmissionRequest,
      | "id"
      | "submittedByName"
      | "submittedByEmail"
      | "discoveredBy"
      | "discoveredByInstitution"
      | "createdAt"
      | "status"
    >
  ): PlantSubmissionRequest => {
    const discovererName = currentUser?.name || "Explorador BioWanka";
    const discovererInstitution =
      currentUser?.school || "Comunidad BioWanka · Huancayo";

    const newReq: PlantSubmissionRequest = {
      ...req,
      id: `req-${Date.now()}`,
      submittedByName: discovererName,
      submittedByEmail: currentUser?.email || "anonimo@biowanka.edu.pe",
      discoveredBy: discovererName,
      discoveredByInstitution: discovererInstitution,
      createdAt: new Date().toISOString(),
      status: "pending",
    };
    setSubmissionRequests((prev) => [newReq, ...prev]);
    void upsertPlantRequestToCloud(newReq);

    // Grant +40 initial EcoPuntos for submitting a field mapping report
    awardBonusPoints(currentUser?.email, 40);

    confetti({
      particleCount: 45,
      spread: 60,
      origin: { y: 0.65 },
      colors: ["#F59E0B", "#34D399", "#1D5B34"],
    });

    return newReq;
  };

  const assignFieldVerification = (requestId: string, inspectorName: string) => {
    const cleanInspector = inspectorName.trim() || "Equipo Botánico BioWanka";
    setSubmissionRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updated: PlantSubmissionRequest = {
          ...r,
          status: "assigned",
          assignedInspector: cleanInspector,
          assignedAt: new Date().toISOString(),
        };
        void upsertPlantRequestToCloud(updated);
        return updated;
      })
    );
  };

  const approveOfficialPlant = (
    requestId: string,
    curation: { scientificName: string; botanicalFamily: string; qrCode: string }
  ) => {
    const target = submissionRequests.find((r) => r.id === requestId);
    if (!target) return;

    const finalScientific =
      curation.scientificName.trim() || target.scientificName || "Especie Nativa Verificada";
    const finalFamily = curation.botanicalFamily.trim() || "Flora Altoandina";
    const finalQr = curation.qrCode.trim().toUpperCase() || "BIOWANKA";

    setSubmissionRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updated: PlantSubmissionRequest = {
          ...r,
          status: "official",
          scientificName: finalScientific,
          botanicalFamily: finalFamily,
          assignedQrCode: finalQr,
        };
        void upsertPlantRequestToCloud(updated);
        return updated;
      })
    );

    const badgeLabel =
      target.requestType === "urgent_watering"
        ? "⚠️ Riego reportado por comunidad"
        : target.requestType === "care_task"
        ? "📏 Tarea de cuidado oficial"
        : "🏅 Ejemplar Oficial Verificado";
    const badgeTone =
      target.requestType === "urgent_watering"
        ? "orange"
        : target.requestType === "care_task"
        ? "blue"
        : "emerald";

    const publishedCategory: MissionCategory =
      target.requestType === "urgent_watering"
        ? "riego"
        : target.requestType === "care_task"
        ? "seguimiento"
        : "exploracion";

    const newMission: PlantMarkerData = {
      id: `mission-${target.id}`,
      name: target.name,
      scientificName: finalScientific,
      category:
        target.requestType === "urgent_watering"
          ? "Alerta de Riego"
          : target.requestType === "care_task"
          ? "Tarea de Cuidado"
          : `Ejemplar Oficial · ${finalFamily}`,
      missionCategory: publishedCategory,
      description: target.traditionalUses
        ? `${target.description} Usos: ${target.traditionalUses}`
        : target.description,
      location: target.zoneReference || target.location,
      lat: target.lat,
      lng: target.lng,
      type: "plant",
      points: 35,
      imageUrl: target.photoUrl || "/assets/cantuta-mission.jpg",
      expectedCode: finalQr,
      curationStatus: "official",
      discoveredBy: target.discoveredBy || target.submittedByName,
      discoveredByInstitution:
        target.discoveredByInstitution || "Comunidad BioWanka",
      botanicalFamily: finalFamily,
      urgentBadge: {
        label: badgeLabel,
        tone: badgeTone,
      },
      question: {
        q: `¿En qué zona de Huancayo fue registrado este ejemplar oficial de ${target.name}?`,
        options: [
          target.zoneReference || target.location || "Valle del Mantaro, Huancayo",
          "Desierto costero",
          "Alta mar",
        ],
        correct: 0,
      },
    };

    setApprovedCommunityMissions((prev) => {
      if (prev.some((m) => m.id === newMission.id)) return prev;
      return [newMission, ...prev];
    });

    // Award +150 EcoPuntos bonus to the discoverer
    awardBonusPoints(target.submittedByEmail, 150);

    confetti({
      particleCount: 65,
      spread: 75,
      origin: { y: 0.6 },
      colors: ["#34D399", "#1D5B34", "#FBBF24"],
    });
  };

  const rejectPlantRequest = (requestId: string, reason: string) => {
    setSubmissionRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updated: PlantSubmissionRequest = {
          ...r,
          status: "rejected",
          rejectionReason: reason.trim() || "Registro duplicado o especie no nativa.",
        };
        void upsertPlantRequestToCloud(updated);
        return updated;
      })
    );
  };

  // Initial Cloud Sync from Supabase on mount (profiles + curation requests)
  useEffect(() => {
    let active = true;
    async function syncFromSupabase() {
      const [cloudProfiles, cloudRequests] = await Promise.all([
        fetchAllExplorerProfiles(),
        fetchAllPlantRequests(),
      ]);
      if (!active) return;

      const localAccounts = loadStoredAccounts();
      const cloudEmails = new Set(cloudProfiles.map((r) => r.email.toLowerCase()));

      if (cloudProfiles.length > 0) {
        let mergedChanged = false;
        cloudProfiles.forEach((row) => {
          const emailKey = row.email.toLowerCase();
          const cloudAccount: UserAccount = normalizeNonAdminAvatar({
            name: row.name,
            email: emailKey,
            school: row.school || "Explorador Independiente - Huancayo",
            city: row.city || "Huancayo, Junín",
            avatarUrl: row.avatar_url || DEFAULT_AVATAR_URL,
            role: row.role === "admin" ? "admin" : "user",
          });
          const cloudStats: UserStats = {
            points: row.points ?? 0,
            maxPoints: 300,
            level: row.level ?? 0,
            levelName: row.level_name || calculateLevel(row.points ?? 0).name,
            knownPlantsCount: row.known_plants_count ?? 0,
            completedMissionsCount: row.completed_missions_count ?? 0,
            completedObjectives: row.completed_objectives || {},
            discoveredPlantIds: row.discovered_plant_ids || [],
          };

          const existing = localAccounts[emailKey];
          if (!existing) {
            localAccounts[emailKey] = {
              account: cloudAccount,
              password: row.password || "",
              stats: cloudStats,
            };
            mergedChanged = true;
          } else if (cloudStats.points > existing.stats.points) {
            localAccounts[emailKey] = {
              ...existing,
              account: cloudAccount,
              stats: cloudStats,
            };
            mergedChanged = true;
          }
        });
        if (mergedChanged) {
          saveStoredAccounts(localAccounts);
          setAccountsVersion((v) => v + 1);
        }
      }

      // Push any local accounts that don't exist in Supabase yet
      Object.values(localAccounts).forEach((entry) => {
        const emailKey = entry.account.email?.toLowerCase();
        if (emailKey && !cloudEmails.has(emailKey)) {
          void upsertExplorerProfile({
            account: entry.account,
            password: entry.password,
            stats: entry.stats || INITIAL_STATS,
          });
        }
      });

      if (cloudRequests.length > 0) {
        setSubmissionRequests((prev) => {
          const map = new Map<string, PlantSubmissionRequest>();
          prev.forEach((r) => map.set(r.id, r));
          cloudRequests.forEach((r) => map.set(r.id, r));
          const merged = Array.from(map.values()).sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          if (
            merged.length === prev.length &&
            merged.every(
              (m, i) =>
                m.id === prev[i]?.id &&
                m.status === prev[i]?.status &&
                m.assignedInspector === prev[i]?.assignedInspector
            )
          ) {
            return prev;
          }
          return merged;
        });

        const officialReqs = cloudRequests.filter((r) => r.status === "official");
        if (officialReqs.length > 0) {
          setApprovedCommunityMissions((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const additions: PlantMarkerData[] = [];
            officialReqs.forEach((target) => {
              const missionId = `mission-${target.id}`;
              if (existingIds.has(missionId)) return;
              const badgeLabel =
                target.requestType === "urgent_watering"
                  ? "⚠️ Riego reportado por comunidad"
                  : target.requestType === "care_task"
                  ? "📏 Tarea de cuidado oficial"
                  : "🏅 Ejemplar Oficial Verificado";
              const badgeTone =
                target.requestType === "urgent_watering"
                  ? "orange"
                  : target.requestType === "care_task"
                  ? "blue"
                  : "emerald";
              const publishedCategory: MissionCategory =
                target.requestType === "urgent_watering"
                  ? "riego"
                  : target.requestType === "care_task"
                  ? "seguimiento"
                  : "exploracion";

              additions.push({
                id: missionId,
                name: target.name,
                scientificName: target.scientificName || "Especie Nativa Verificada",
                category:
                  target.requestType === "urgent_watering"
                    ? "Alerta de Riego"
                    : target.requestType === "care_task"
                    ? "Tarea de Cuidado"
                    : `Ejemplar Oficial · ${target.botanicalFamily || "Flora Altoandina"}`,
                missionCategory: publishedCategory,
                description: target.traditionalUses
                  ? `${target.description} Usos: ${target.traditionalUses}`
                  : target.description,
                location: target.zoneReference || target.location,
                lat: target.lat,
                lng: target.lng,
                type: "plant",
                points: 35,
                imageUrl: target.photoUrl || "/assets/cantuta-mission.jpg",
                expectedCode: target.assignedQrCode || "BIOWANKA",
                curationStatus: "official",
                discoveredBy: target.discoveredBy || target.submittedByName,
                discoveredByInstitution:
                  target.discoveredByInstitution || "Comunidad BioWanka",
                botanicalFamily: target.botanicalFamily || "Flora Altoandina",
                urgentBadge: {
                  label: badgeLabel,
                  tone: badgeTone,
                },
                question: {
                  q: `¿En qué zona de Huancayo fue registrado este ejemplar oficial de ${target.name}?`,
                  options: [
                    target.zoneReference || target.location || "Valle del Mantaro, Huancayo",
                    "Desierto costero",
                    "Alta mar",
                  ],
                  correct: 0,
                },
              });
            });
            return additions.length > 0 ? [...additions, ...prev] : prev;
          });
        }
      }
    }

    void syncFromSupabase();
    const intervalId = setInterval(() => {
      if (typeof document === "undefined" || document.visibilityState === "visible") {
        void syncFromSupabase();
      }
    }, 5000);

    const handleFocus = () => {
      void syncFromSupabase();
    };
    if (typeof window !== "undefined") {
      window.addEventListener("focus", handleFocus);
    }

    return () => {
      active = false;
      clearInterval(intervalId);
      if (typeof window !== "undefined") {
        window.removeEventListener("focus", handleFocus);
      }
    };
  }, []);

  const reviewPlantRequest = (
    requestId: string,
    decision: "approved" | "rejected"
  ) => {
    if (decision === "approved") {
      const target = submissionRequests.find((r) => r.id === requestId);
      approveOfficialPlant(requestId, {
        scientificName: target?.scientificName || "Especie Nativa Verificada",
        botanicalFamily: "Flora Andina",
        qrCode: "BIOWANKA",
      });
    } else {
      rejectPlantRequest(requestId, "Observado por curaduría botánica.");
    }
  };

  return (
    <GameContext.Provider
      value={{
        isAuthenticated,
        isAdmin,
        currentUser,
        login,
        register,
        logout,
        updateAvatar,
        communityAccounts,
        stats,
        verifyAndCompleteObjective,
        isObjectiveCompleted,
        resetProgress,
        submissionRequests,
        approvedCommunityMissions,
        submitPlantRequest,
        assignFieldVerification,
        approveOfficialPlant,
        rejectPlantRequest,
        reviewPlantRequest,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = (): GameContextType => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
};
