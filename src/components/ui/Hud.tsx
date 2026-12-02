"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  MISSION_TRANSLATIONS,
  PLANET_BY_ID,
  PLANETS,
  PROBE_CONFIG,
  TIME_SCALES,
} from "@/lib/sceneConfig";
import type { CameraMode } from "@/lib/sceneConfig";
import { PROBE_FUEL_MAX_VALUE, SIM, simActions, transferStatus } from "@/lib/simulation";
import { useSceneStore } from "@/store/sceneStore";

function useIdleFade() {
  const setUiFaded = useSceneStore((s) => s.setUiFaded);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const poke = () => {
      setUiFaded(false);
      if (timer.current) {
        window.clearTimeout(timer.current);
      }
      timer.current = window.setTimeout(() => setUiFaded(true), 4000);
    };
    window.addEventListener("pointermove", poke);
    window.addEventListener("keydown", poke);
    poke();
    return () => {
      window.removeEventListener("pointermove", poke);
      window.removeEventListener("keydown", poke);
      if (timer.current) {
        window.clearTimeout(timer.current);
      }
    };
  }, [setUiFaded]);
}

export function ThemeToggle() {
  const theme = useSceneStore((s) => s.theme);
  const toggleTheme = useSceneStore((s) => s.toggleTheme);
  const light = theme === "light";
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-pressed={light}
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      onClick={toggleTheme}
      data-testid="theme-toggle"
    >
      {light ? "☀" : "☾"}
    </button>
  );
}

function CameraSwitcher() {
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const setCameraMode = useSceneStore((s) => s.setCameraMode);
  const modes: { id: CameraMode; label: string }[] = [
    { id: "map", label: "Map" },
    { id: "inspect", label: "Inspect" },
    { id: "fly", label: "Fly" },
  ];
  return (
    <div className="switcher" role="group" aria-label="Camera mode">
      {modes.map((m) => (
        <button
          key={m.id}
          type="button"
          className={cameraMode === m.id ? "active" : ""}
          aria-pressed={cameraMode === m.id}
          onClick={() => setCameraMode(m.id)}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}

function TimePanel() {
  const paused = useSceneStore((s) => s.paused);
  const togglePaused = useSceneStore((s) => s.togglePaused);
  const timeScale = useSceneStore((s) => s.timeScale);
  const setTimeScale = useSceneStore((s) => s.setTimeScale);

  return (
    <div className="panel time-panel">
      <button
        type="button"
        className="icon-btn"
        onClick={togglePaused}
        aria-label={paused ? "Resume simulation" : "Pause simulation"}
        data-testid="pause-toggle"
      >
        {paused ? "▶" : "II"}
      </button>
      <div className="rate-group" role="group" aria-label="Time scale">
        {TIME_SCALES.map((r) => (
          <button
            key={r.value}
            type="button"
            className={timeScale === r.value ? "active" : ""}
            aria-pressed={timeScale === r.value}
            onClick={() => setTimeScale(r.value)}
            data-testid={`rate-${r.value}`}
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function TelemetryPanel() {
  const telemetry = useSceneStore((s) => s.telemetry);
  const fuelPct = Math.max(0, Math.min(100, (telemetry.fuel / PROBE_FUEL_MAX_VALUE) * 100));
  return (
    <div className="panel telemetry-panel" aria-label="Telemetry">
      <div className="telemetry-row">
        <span className="label">Altitude</span>
        <span className="value" data-testid="telemetry-altitude">
          {telemetry.altitude.toFixed(2)} AU
        </span>
      </div>
      <div className="telemetry-row">
        <span className="label">Speed</span>
        <span className="value" data-testid="telemetry-speed">
          {telemetry.speed.toFixed(2)} AU/yr
        </span>
      </div>
      <div className="telemetry-row">
        <span className="label">Fuel</span>
        <span className="bar-wrap">
          <span className="bar" style={{ width: `${fuelPct}%` }} />
        </span>
        <span className="value">{telemetry.fuel.toFixed(3)}</span>
      </div>
    </div>
  );
}

function BodyPanel() {
  const selectedBodyId = useSceneStore((s) => s.selectedBodyId);
  const selectBody = useSceneStore((s) => s.selectBody);
  const setCameraMode = useSceneStore((s) => s.setCameraMode);
  const massFactor = useSceneStore((s) => s.massFactor);
  const setMassFactor = useSceneStore((s) => s.setMassFactor);

  if (!selectedBodyId || !PLANET_BY_ID[selectedBodyId]) {
    return null;
  }
  const planet = PLANET_BY_ID[selectedBodyId];
  const body = SIM.bodies.get(selectedBodyId);

  return (
    <div className="panel body-panel" data-testid="body-panel">
      <div className="panel-head">
        <h2>{planet.name}</h2>
        <button
          type="button"
          className="icon-btn"
          onClick={() => selectBody(null)}
          aria-label="Close body panel"
        >
          ×
        </button>
      </div>
      <p className="desc">{planet.description}</p>
      {body && (
        <dl className="facts">
          <div>
            <dt>Period</dt>
            <dd>{body.periodYears.toFixed(2)} yr</dd>
          </div>
          <div>
            <dt>Semi-major</dt>
            <dd>{planet.elements.sma} AU</dd>
          </div>
          <div>
            <dt>Eccentricity</dt>
            <dd>{planet.elements.ecc.toFixed(2)}</dd>
          </div>
        </dl>
      )}
      <label className="slider-label" htmlFor="mass-factor">
        Simulated mass
      </label>
      <input
        id="mass-factor"
        type="range"
        min={0.25}
        max={4}
        step={0.05}
        value={massFactor}
        onChange={(e) => setMassFactor(parseFloat(e.target.value))}
      />
      <div className="body-actions">
        <button type="button" onClick={() => setCameraMode("inspect")}>
          Focus
        </button>
      </div>
    </div>
  );
}

function BodyList() {
  const selectedBodyId = useSceneStore((s) => s.selectedBodyId);
  const selectBody = useSceneStore((s) => s.selectBody);

  return (
    <div className="panel body-list" role="group" aria-label="Bodies">
      <h2>Bodies</h2>
      <div className="body-chips">
        {PLANETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={selectedBodyId === p.id ? "active" : ""}
            aria-pressed={selectedBodyId === p.id}
            onClick={() => selectBody(p.id)}
            data-testid={`body-select-${p.id}`}
          >
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function MissionPanel() {
  const missionStatus = useSceneStore((s) => s.missionStatus);
  const missionTargetId = useSceneStore((s) => s.missionTargetId);
  const startMission = useSceneStore((s) => s.startMission);
  const setMissionStatus = useSceneStore((s) => s.setMissionStatus);
  const status = transferStatus();

  const targets = useMemo(
    () => PLANETS.filter((p) => p.id !== PROBE_CONFIG.startBodyId && p.id !== missionTargetId),
    [missionTargetId],
  );

  if (missionStatus === "success" || missionStatus === "failed") {
    return (
      <div className="panel mission-toast" data-testid="mission-toast">
        <p className={missionStatus === "success" ? "success" : "failed"}>
          {missionStatus === "success"
            ? `Probe delivered to ${missionTargetId ? MISSION_TRANSLATIONS[missionTargetId] : "target"}.`
            : "Mission failed. The probe ran out of fuel or drifted out of the system."}
        </p>
        <button type="button" onClick={() => setMissionStatus("idle")}>
          Dismiss
        </button>
      </div>
    );
  }

  return (
    <div className="panel mission-panel" data-testid="mission-panel">
      <h2>Mission</h2>
      {missionStatus === "idle" && (
        <>
          <p className="subtle">Choose a delivery target for the {PROBE_CONFIG.name} probe.</p>
          <div className="target-list">
            {targets.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => startMission(t.id)}
                data-testid={`target-${t.id}`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </>
      )}
      {missionStatus === "planning" && missionTargetId && (
        <>
          <p>
            Target: <strong>{MISSION_TRANSLATIONS[missionTargetId]}</strong>
          </p>
          <p className="subtle">Required delta-v: {status.needed.toFixed(3)} AU/yr</p>
          <p className="subtle">
            Alignment: {Math.abs(status.separation - Math.PI).toFixed(2)} rad from opposition
          </p>
          <p className="subtle">
            Wait until the probe sits opposite the target, then execute the transfer.
          </p>
          <div className="mission-actions">
            <button
              type="button"
              disabled={!status.ready}
              onClick={() => simActions.executeTransfer()}
              data-testid="execute-transfer"
            >
              {status.ready ? "Execute transfer" : "Waiting for alignment"}
            </button>
            <button type="button" onClick={() => setMissionStatus("idle")}>
              Cancel
            </button>
          </div>
        </>
      )}
      {missionStatus === "inTransit" && missionTargetId && (
        <p>
          En route to <strong>{MISSION_TRANSLATIONS[missionTargetId]}</strong>…
        </p>
      )}
    </div>
  );
}

function KeyboardShortcuts() {
  const setCameraMode = useSceneStore((s) => s.setCameraMode);
  const selectBody = useSceneStore((s) => s.selectBody);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        selectBody(null);
      } else if (e.key === "m") {
        setCameraMode("map");
      } else if (e.key === "i") {
        setCameraMode("inspect");
      } else if (e.key === "f") {
        setCameraMode("fly");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectBody, setCameraMode]);

  return null;
}

export function Hud() {
  useIdleFade();
  const uiFaded = useSceneStore((s) => s.uiFaded);
  const theme = useSceneStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <>
      <KeyboardShortcuts />
      <div className={uiFaded ? "hud faded" : "hud"} data-testid="hud">
        <ThemeToggle />
        <CameraSwitcher />
        <MissionPanel />
        <BodyList />
        <BodyPanel />
        <TelemetryPanel />
        <TimePanel />
        <div className="hint">M map · I inspect · F fly · Esc deselect</div>
      </div>
    </>
  );
}
