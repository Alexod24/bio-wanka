"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import confetti from "canvas-confetti";

export interface UserAccount {
  name: string;
  email: string;
  school: string;
  city: string;
  avatarUrl: string;
}

export const DEFAULT_CREDENTIALS = {
  email: "geraldine@biowanka.edu.pe",
  password: "wanka",
};

export const DEFAULT_USER: UserAccount = {
  name: "Geraldine Huamán",
  email: "geraldine@biowanka.edu.pe",
  school: "Colegio Santa Isabel - Huancayo",
  city: "Huancayo, Junín",
  avatarUrl: "/assets/avatar-geraldine.png",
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
  currentUser: UserAccount | null;
  login: (email: string, pass: string) => { success: boolean; error?: string };
  register: (data: {
    name: string;
    email: string;
    password: string;
    school?: string;
  }) => { success: boolean; error?: string };
  logout: () => void;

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
}

interface StoredAccountEntry {
  account: UserAccount;
  password: string;
  stats: UserStats;
}

const ACCOUNTS_STORAGE_KEY = "biowanka_accounts";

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
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, StoredAccountEntry>;
      return { ...seed, ...parsed };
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
          return JSON.parse(savedUser);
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
      avatarUrl: "/assets/avatar-geraldine.png",
    };

    accounts[cleanEmail] = {
      account: newAccount,
      password: cleanPass,
      stats: INITIAL_STATS,
    };
    saveStoredAccounts(accounts);

    setIsAuthenticated(true);
    setCurrentUser(newAccount);
    setStats(INITIAL_STATS);

    if (typeof window !== "undefined") {
      localStorage.setItem("biowanka_auth", "true");
      localStorage.setItem("biowanka_user", JSON.stringify(newAccount));
      localStorage.setItem("biowanka_stats", JSON.stringify(INITIAL_STATS));
    }

    return { success: true };
  };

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

  return (
    <GameContext.Provider
      value={{
        isAuthenticated,
        currentUser,
        login,
        register,
        logout,
        stats,
        verifyAndCompleteObjective,
        isObjectiveCompleted,
        resetProgress,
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
