import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CtaSchema, ShortsSceneItem, ShortsTheme, THEME_PRESETS } from "../schema";
import { SceneMedia } from "./SceneMedia";
import { KineticCaption } from "./KineticCaption";
import { z } from "zod";

interface ShortsSceneProps {
  scene: ShortsSceneItem;
  theme: ShortsTheme;
  durationInFrames: number;
  cta?: z.infer<typeof CtaSchema>;
  isLastScene: boolean;
}

const AnimatedContent: React.FC<{
  scene: ShortsSceneItem;
  accentColor: string;
  pillBg: string;
  textColor: string;
  fontFamily: string;
  cta?: z.infer<typeof CtaSchema>;
  isLastScene: boolean;
}> = ({ scene, accentColor, pillBg, textColor, fontFamily, cta, isLastScene }) => {
  const frame = useCurrentFrame();

  const layout = scene.layout ?? "center";
  const justifyContent =
    layout === "top-headline"
      ? "flex-start"
      : layout === "bottom-caption"
        ? "flex-end"
        : "center";

  const paddingTop = layout === "top-headline" ? 220 : 140;
  const paddingBottom = scene.caption ? 420 : 220;

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent,
        alignItems: "center",
        padding: `${paddingTop}px 76px ${paddingBottom}px 76px`,
        textAlign: "center",
        gap: 28,
      }}
    >
      {scene.badge ? (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "12px 28px",
            borderRadius: 999,
            backgroundColor: pillBg,
            border: `2px solid ${accentColor}`,
            color: accentColor,
            fontFamily,
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            opacity: interpolate(frame, [0, 12], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
            translate: interpolate(frame, [0, 14], ["0px -18px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          {scene.badge}
        </div>
      ) : null}

      {scene.headline ? (
        <div
          style={{
            fontFamily,
            fontSize: 78,
            fontWeight: 900,
            lineHeight: 1.18,
            color: textColor,
            whiteSpace: "pre-line",
            textShadow: "0 10px 36px rgba(0, 0, 0, 0.55)",
            opacity: interpolate(frame, [3, 16], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
            translate: interpolate(frame, [3, 18], ["0px 36px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
            scale: interpolate(frame, [3, 18], [0.94, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          {scene.headline}
        </div>
      ) : null}

      {scene.body ? (
        <div
          style={{
            fontFamily,
            fontSize: 40,
            fontWeight: 500,
            lineHeight: 1.42,
            color: "rgba(255, 255, 255, 0.88)",
            maxWidth: 880,
            whiteSpace: "pre-line",
            textShadow: "0 4px 18px rgba(0, 0, 0, 0.5)",
            opacity: interpolate(frame, [9, 22], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
            translate: interpolate(frame, [9, 24], ["0px 26px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          {scene.body}
        </div>
      ) : null}

      {isLastScene && cta ? (
        <div
          style={{
            marginTop: 24,
            padding: "24px 44px",
            borderRadius: 28,
            backgroundColor: accentColor,
            color: "#090D16",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
            boxShadow: `0 18px 50px ${accentColor}55`,
            opacity: interpolate(frame, [16, 28], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
            scale: interpolate(frame, [16, 30], [0.88, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 14, stiffness: 180 }),
            }),
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 42,
              fontWeight: 900,
              lineHeight: 1.2,
            }}
          >
            {cta.text}
          </div>
          {cta.subtext ? (
            <div
              style={{
                fontFamily,
                fontSize: 28,
                fontWeight: 700,
                opacity: 0.85,
              }}
            >
              {cta.subtext}
            </div>
          ) : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const ShortsScene: React.FC<ShortsSceneProps> = ({
  scene,
  theme,
  durationInFrames,
  cta,
  isLastScene,
}) => {
  const { fps } = useVideoConfig();
  const preset = THEME_PRESETS[theme.preset ?? "midnight"];
  const accentColor = theme.accentColor ?? preset.accent;
  const gradient = scene.backgroundGradient ?? preset.bg;
  const textColor = theme.textColor ?? "#FFFFFF";
  const fontFamily =
    theme.fontFamily ??
    "'Noto Sans Bengali', 'Segoe UI', 'Inter', system-ui, sans-serif";

  return (
    <AbsoluteFill>
      <SceneMedia
        media={scene.media}
        gradient={gradient}
        accentColor={accentColor}
        durationInFrames={durationInFrames}
        fps={fps}
      />

      <AnimatedContent
        scene={scene}
        accentColor={accentColor}
        pillBg={preset.pillBg}
        textColor={textColor}
        fontFamily={fontFamily}
        cta={cta}
        isLastScene={isLastScene}
      />

      {scene.caption ? (
        <KineticCaption
          text={scene.caption}
          accentColor={accentColor}
          textColor={textColor}
          fontFamily={fontFamily}
          durationInFrames={durationInFrames}
        />
      ) : null}
    </AbsoluteFill>
  );
};
