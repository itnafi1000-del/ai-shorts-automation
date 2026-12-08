import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";

interface KineticCaptionProps {
  text: string;
  accentColor: string;
  textColor: string;
  fontFamily: string;
  durationInFrames: number;
}

export const KineticCaption: React.FC<KineticCaptionProps> = ({
  text,
  accentColor,
  textColor,
  fontFamily,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const words = text.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return null;
  }

  const activeWindowEnd = Math.max(1, durationInFrames - 8);
  const progress = Math.min(0.999, Math.max(0, frame / activeWindowEnd));
  const activeIndex = Math.floor(progress * words.length);

  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        bottom: 240,
        display: "flex",
        justifyContent: "center",
        opacity: interpolate(frame, [0, 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
        translate: interpolate(frame, [0, 12], ["0px 24px", "0px 0px"], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(9, 12, 22, 0.78)",
          border: `2px solid ${accentColor}44`,
          borderRadius: 28,
          padding: "24px 34px",
          boxShadow: "0 18px 50px rgba(0, 0, 0, 0.45)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "10px 14px",
          maxWidth: 940,
        }}
      >
        {words.map((word, idx) => {
          const isActive = idx === activeIndex;
          const isSpoken = idx < activeIndex;

          return (
            <span
              key={`${word}-${idx}`}
              style={{
                fontFamily,
                fontSize: 44,
                fontWeight: 800,
                lineHeight: 1.32,
                color: isActive ? "#090D16" : textColor,
                backgroundColor: isActive ? accentColor : "transparent",
                padding: isActive ? "2px 14px" : "2px 4px",
                borderRadius: 14,
                opacity: isActive ? 1 : isSpoken ? 0.92 : 0.62,
                textShadow: isActive
                  ? "none"
                  : "0 2px 10px rgba(0, 0, 0, 0.65)",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
