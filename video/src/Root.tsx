import { Composition } from 'remotion';
import { HeroBackground } from './HeroBackground';

export const RemotionRoot = () => {
  return (
    <Composition
      id="HeroBackground"
      component={HeroBackground}
      durationInFrames={360}
      fps={30}
      width={1280}
      height={720}
    />
  );
};
