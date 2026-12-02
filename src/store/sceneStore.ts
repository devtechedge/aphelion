import { create } from "zustand";
import { TIME_SCALE_DEFAULT } from "@/lib/sceneConfig";
import type { CameraMode } from "@/lib/sceneConfig";

export type MissionStatus = "idle" | "planning" | "inTransit" | "success" | "failed";

export type Theme = "dark" | "light";

export interface Telemetry {
  altitude: number;
  speed: number;
  fuel: number;
  targetName: string;
}

interface SceneState {
  selectedBodyId: string | null;
  cameraMode: CameraMode;
  timeScale: number;
  paused: boolean;
  massFactor: number;
  missionStatus: MissionStatus;
  missionTargetId: string | null;
  telemetry: Telemetry;
  uiFaded: boolean;
  theme: Theme;

  selectBody: (id: string | null) => void;
  toggleTheme: () => void;
  setCameraMode: (mode: CameraMode) => void;
  setTimeScale: (scale: number) => void;
  togglePaused: () => void;
  setMassFactor: (factor: number) => void;
  startMission: (targetId: string) => void;
  setMissionStatus: (status: MissionStatus) => void;
  setTelemetry: (t: Telemetry) => void;
  setUiFaded: (faded: boolean) => void;
}

const THEME_KEY = "aphelion-theme";

function initialTheme(): Theme {
  if (typeof window === "undefined") {
    return "dark";
  }
  return window.localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
}

export const useSceneStore = create<SceneState>((set, get) => ({
  selectedBodyId: null,
  cameraMode: "map",
  timeScale: TIME_SCALE_DEFAULT,
  paused: false,
  massFactor: 1,
  missionStatus: "idle",
  missionTargetId: null,
  telemetry: { altitude: 0, speed: 0, fuel: 0, targetName: "" },
  uiFaded: false,
  theme: initialTheme(),

  selectBody: (id) => set({ selectedBodyId: id, uiFaded: false }),
  toggleTheme: () => {
    const next: Theme = get().theme === "dark" ? "light" : "dark";
    window.localStorage.setItem(THEME_KEY, next);
    set({ theme: next, uiFaded: false });
  },
  setCameraMode: (mode) => set({ cameraMode: mode, uiFaded: false }),
  setTimeScale: (scale) => set({ timeScale: scale, uiFaded: false }),
  togglePaused: () => set((s) => ({ paused: !s.paused, uiFaded: false })),
  setMassFactor: (factor) => set({ massFactor: factor, uiFaded: false }),
  startMission: (targetId) =>
    set({ missionTargetId: targetId, missionStatus: "planning", uiFaded: false }),
  setMissionStatus: (status) => set({ missionStatus: status, uiFaded: false }),
  setTelemetry: (t) => set({ telemetry: t }),
  setUiFaded: (faded) => set({ uiFaded: faded }),
}));
