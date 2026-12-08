import React from "react";
import { Composition } from "remotion";
import {
  ShortsVideo,
  calculateShortsMetadata,
  getTotalDurationInFrames,
} from "./ShortsVideo";
import { ShortsJobSchema, defaultShortsProps } from "./schema";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ShortsVideo"
        component={ShortsVideo}
        schema={ShortsJobSchema}
        defaultProps={defaultShortsProps}
        durationInFrames={getTotalDurationInFrames(defaultShortsProps)}
        fps={defaultShortsProps.fps ?? 30}
        width={defaultShortsProps.width ?? 1080}
        height={defaultShortsProps.height ?? 1920}
        calculateMetadata={calculateShortsMetadata}
      />
    </>
  );
};
