import React from "react";
import { Composition } from "remotion";
import { HalifaxShort, HALIFAX_FRAMES } from "./videos/halifax/Bridge";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="HalifaxShort" component={HalifaxShort} durationInFrames={HALIFAX_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
