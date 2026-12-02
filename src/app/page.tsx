"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import { Hud } from "@/components/ui/Hud";

const SceneCanvas = dynamic(
  () => import("@/components/scene/AphelionScene").then((m) => m.AphelionScene),
  {
    ssr: false,
    loading: () => (
      <div className="boot" data-testid="boot">
        <div className="boot-spinner" aria-hidden="true" />
        <p>Compiling shaders…</p>
      </div>
    ),
  },
);

interface BoundaryProps {
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

class SceneBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="boot" role="alert">
          <p>The 3D view could not be started.</p>
          <p className="subtle">
            Your browser needs WebGL support. Try a current version of Chrome, Edge, Safari, or
            Firefox.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function Home() {
  return (
    <main className="scene-shell">
      <SceneBoundary>
        <SceneCanvas />
      </SceneBoundary>
      <Hud />
    </main>
  );
}
