import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { ShortsJob, THEME_PRESETS } from "./schema";
import { ShortsScene } from "./components/ShortsScene";
import { resolveAssetSrc } from "./components/SceneMedia";

export const getTotalDurationInFrames = (props: ShortsJob): number => {
  const fps = props.fps ?? 30;
  const transitionType = props.transition?.type ?? "fade";
  const transitionFrames =
    transitionType === "none"
      ? 0
      : Math.round((props.transition?.durationSec ?? 0.35) * fps);

  const sceneFramesSum = props.scenes.reduce((acc, scene) => {
    return acc + Math.max(15, Math.round((scene.durationSec ?? 3.5) * fps));
  }, 0);

  const totalOverlap =
    Math.max(0, props.scenes.length - 1) * transitionFrames;

  return Math.max(30, sceneFramesSum - totalOverlap);
};

export const calculateShortsMetadata: CalculateMetadataFunction<ShortsJob> = ({
  props,
}) => {
  const fps = props.fps ?? 30;
  const width = props.width ?? 1080;
  const height = props.height ?? 1920;

  return {
    durationInFrames: getTotalDurationInFrames(props),
    fps,
    width,
    height,
  };
};

const TopChrome: React.FC<{
  showProgressBar: boolean;
  accentColor: string;
  brandHandle?: string;
  fontFamily: string;
}> = ({ showProgressBar, accentColor, brandHandle, fontFamily }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progressPct = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 100],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {showProgressBar ? (
        <div
          style={{
            position: "absolute",
            top: 44,
            left: 48,
            right: 48,
            height: 10,
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.22)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: "100%",
              borderRadius: 999,
              backgroundColor: accentColor,
            }}
          />
        </div>
      ) : null}

      {brandHandle ? (
        <div
          style={{
            position: "absolute",
            top: 84,
            left: 52,
            fontFamily,
            fontSize: 30,
            fontWeight: 700,
            color: "rgba(255, 255, 255, 0.82)",
            textShadow: "0 2px 10px rgba(0, 0, 0, 0.55)",
          }}
        >
          {brandHandle}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const BackgroundMusic: React.FC<{ src: string; baseVolume: number }> = ({
  src,
  baseVolume,
}) => {
  const { durationInFrames, fps } = useVideoConfig();
  const fadeFrames = Math.min(Math.round(1.2 * fps), Math.floor(durationInFrames / 3));

  return (
    <Audio
      src={resolveAssetSrc(src)}
      loop
      volume={(f) =>
        interpolate(
          f,
          [0, 12, Math.max(13, durationInFrames - fadeFrames), durationInFrames],
          [0, baseVolume, baseVolume, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )
      }
    />
  );
};

export const ShortsVideo: React.FC<ShortsJob> = (props) => {
  const { fps } = useVideoConfig();
  const theme = props.theme ?? {
    preset: "midnight" as const,
    textColor: "#FFFFFF",
    fontFamily:
      "'Noto Sans Bengali', 'Segoe UI', 'Inter', system-ui, sans-serif",
    showProgressBar: true,
  };
  const preset = THEME_PRESETS[theme.preset ?? "midnight"];
  const accentColor = theme.accentColor ?? preset.accent;
  const fontFamily =
    theme.fontFamily ??
    "'Noto Sans Bengali', 'Segoe UI', 'Inter', system-ui, sans-serif";

  const transitionType = props.transition?.type ?? "fade";
  const transitionFrames =
    transitionType === "none"
      ? 0
      : Math.round((props.transition?.durationSec ?? 0.35) * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <TransitionSeries>
        {props.scenes.map((scene, index) => {
          const durationInFrames = Math.max(
            15,
            Math.round((scene.durationSec ?? 3.5) * fps),
          );
          const isLast = index === props.scenes.length - 1;

          return (
            <React.Fragment key={scene.id ?? `scene-${index}`}>
              <TransitionSeries.Sequence durationInFrames={durationInFrames}>
                <ShortsScene
                  scene={scene}
                  theme={theme}
                  durationInFrames={durationInFrames}
                  cta={props.cta}
                  isLastScene={isLast}
                />
              </TransitionSeries.Sequence>

              {!isLast && transitionFrames > 0 ? (
                <TransitionSeries.Transition
                  presentation={
                    transitionType === "slide"
                      ? slide({ direction: "from-bottom" })
                      : fade()
                  }
                  timing={linearTiming({ durationInFrames: transitionFrames })}
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </TransitionSeries>

      <TopChrome
        showProgressBar={theme.showProgressBar ?? true}
        accentColor={accentColor}
        brandHandle={theme.brandHandle}
        fontFamily={fontFamily}
      />

      {props.audio?.voiceoverSrc ? (
        <Audio
          src={resolveAssetSrc(props.audio.voiceoverSrc)}
          volume={props.audio.voiceoverVolume ?? 1}
        />
      ) : null}

      {props.audio?.musicSrc ? (
        <BackgroundMusic
          src={props.audio.musicSrc}
          baseVolume={props.audio.musicVolume ?? 0.22}
        />
      ) : null}
    </AbsoluteFill>
  );
};
