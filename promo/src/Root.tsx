import React from 'react';
import {Composition} from 'remotion';
import {BenTVCinematicPromo} from './Promo';
import {FPS, DURATION} from './timeline';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="BenTVCinematicPromo"
    component={BenTVCinematicPromo}
    durationInFrames={DURATION}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
