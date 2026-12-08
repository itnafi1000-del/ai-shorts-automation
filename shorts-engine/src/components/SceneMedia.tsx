import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Video } from "@remotion/media";
import { ShortsSceneItem } from "../schema";

export const resolveAssetSrc = (src: string): string => {
  if (/^https?:\/\//i.test(src) || src.startsWith("data:")) {
    return src;
  }
  const normalized = src.replace(/^\/+/, "").replace(/^public\//i, "");
  return staticFile(normalized);
};

interface SceneMediaProps {
  media?: ShortsSceneItem["media"];
  gradient: [string, string];
  accentColor: string;
  durationInFrames: number;
  fps: number;
}

export const SceneMedia: React.FC<SceneMediaProps> = ({
  media,
  gradient,
  accentColor,
  durationInFrames,
  fps,
}) => {
  const frame = useCurrentFrame();

  if (media) {
    const src = resolveAssetSrc(media.src);
    const kenBurns = media.kenBurns ?? "zoom-in";
    const scaleRange: [number, number] =
      kenBurns === "zoom-in"
        ? [1, 1.1]
        : kenBurns === "zoom-out"
          ? [1.1, 1]
          : [1.06, 1.06];

    const translateRange: [string, string] =
      kenBurns === "pan-left"
        ? ["24px 0px", "-24px 0px"]
        : kenBurns === "pan-right"
          ? ["-24px 0px", "24px 0px"]
          : ["0px 0px", "0px 0px"];

    const overlayOpacity = media.overlayOpacity ?? 0.45;

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000000" }}>
        {media.type === "video" ? (
          <Video
            src={src}
            muted={media.muted ?? true}
            volume={media.volume ?? 1}
            trimBefore={Math.round((media.trimStartSec ?? 0) * fps)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              scale: interpolate(frame, [0, durationInFrames], scaleRange, {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              translate: interpolate(
                frame,
                [0, durationInFrames],
                translateRange,
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                },
              ),
            }}
          />
        ) : (
          <Img
            src={src}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              scale: interpolate(frame, [0, durationInFrames], scaleRange, {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              translate: interpolate(
                frame,
                [0, durationInFrames],
                translateRange,
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                },
              ),
            }}
          />
        )}

        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, rgba(0,0,0,${overlayOpacity * 0.9}) 0%, rgba(0,0,0,${overlayOpacity * 0.55}) 45%, rgba(0,0,0,${Math.min(0.88, overlayOpacity + 0.25)}) 100%)`,
          }}
        />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${gradient[0]} 0%, ${gradient[1]} 100%)`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 760,
          height: 760,
          borderRadius: "50%",
          background: accentColor,
          opacity: 0.16,
          filter: "blur(140px)",
          top: -120,
          right: -180,
          translate: interpolate(
            frame,
            [0, durationInFrames],
            ["0px 0px", "-60px 90px"],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          ),
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 680,
          height: 680,
          borderRadius: "50%",
          background: accentColor,
          opacity: 0.12,
          filter: "blur(150px)",
          bottom: 120,
          left: -180,
          translate: interpolate(
            frame,
            [0, durationInFrames],
            ["0px 0px", "70px -80px"],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          ),
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          opacity: 0.35,
        }}
      />
    </AbsoluteFill>
  );
};
