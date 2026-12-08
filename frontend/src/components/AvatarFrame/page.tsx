import Image from "next/image";
import type { ReactNode } from "react";

import styles from "./avatar-frame.module.css";

const AVATAR_FRAME_OVERLAYS: Record<string, { src?: string; animation?: "spin" | "hue" | "status" }> = {
  glitchFrame: { src: "/avatar-frames/avatar-frame-glitches.svg" },
  orbitFrame: { src: "/avatar-frames/avatar-frame-orbit.png", animation: "spin" },
  solarFrame: { src: "/avatar-frames/avatar-frame-solar.png" },
  statusOnlineFrame: { animation: "status" },
  statusAvailableFrame: { animation: "status" },
  statusOfflineFrame: { animation: "status" },
  statusBusyFrame: { animation: "status" },
  statusSleepingFrame: { animation: "status" },
};

export function hasAvatarFrameOverlay(frame?: string) {
  return Boolean(frame && AVATAR_FRAME_OVERLAYS[frame]);
}

export function AvatarFrame({ frame, children, disableGlow = false }: { frame?: string; children: ReactNode; disableGlow?: boolean }) {
  const overlay = frame ? AVATAR_FRAME_OVERLAYS[frame] : undefined;
  if (!overlay) return children;

  return (
    <span className={`${styles.frame} ${overlay.animation === "status" ? styles.statusFrame : ""}`} data-avatar-frame={frame} data-disable-glow={disableGlow || undefined}>
      {children}
      {overlay.animation === "status" ? null : <Image className={`${styles.overlay} ${overlay.animation ? styles[overlay.animation] : ""}`} data-avatar-frame-overlay="" src={overlay.src!} alt="" aria-hidden="true" width={640} height={640} unoptimized />}
    </span>
  );
}
