import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

interface SceneSpec {
  src: string;
  startFrame: number;
  endFrame: number;
  scaleFrom: number;
  scaleTo: number;
  panXFrom: number;
  panXTo: number;
  panYFrom: number;
  panYTo: number;
}

const FADE = 24;
const TOTAL = 360;

const SCENES: SceneSpec[] = [
  {
    src: 'images/hero-bay.png',
    startFrame: 0,
    endFrame: 90,
    scaleFrom: 1.04,
    scaleTo: 1.11,
    panXFrom: 0,
    panXTo: -16,
    panYFrom: 0,
    panYTo: -6,
  },
  {
    src: 'images/diagnostics.png',
    startFrame: 90,
    endFrame: 180,
    scaleFrom: 1.1,
    scaleTo: 1.04,
    panXFrom: -12,
    panXTo: 12,
    panYFrom: 4,
    panYTo: -4,
  },
  {
    src: 'images/brakes-suspension.png',
    startFrame: 180,
    endFrame: 270,
    scaleFrom: 1.12,
    scaleTo: 1.04,
    panXFrom: 10,
    panXTo: -10,
    panYFrom: 8,
    panYTo: -6,
  },
  {
    src: 'images/detailing-bay.png',
    startFrame: 270,
    endFrame: 360,
    scaleFrom: 1.04,
    scaleTo: 1.1,
    panXFrom: 12,
    panXTo: -8,
    panYFrom: -4,
    panYTo: 4,
  },
];

function SceneLayer({
  scene,
  frame,
  isFirst,
  isLast,
}: {
  scene: SceneSpec;
  frame: number;
  isFirst: boolean;
  isLast: boolean;
}) {
  const duration = scene.endFrame - scene.startFrame;
  const local = frame - scene.startFrame;

  // Seamless wrap-around opacity so frame 359 blends smoothly into frame 0
  let opacity = 0;

  if (frame >= scene.startFrame - FADE && frame <= scene.endFrame + FADE) {
    if (frame < scene.startFrame) {
      opacity = interpolate(frame, [scene.startFrame - FADE, scene.startFrame], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.ease),
      });
    } else if (frame <= scene.endFrame - FADE) {
      opacity = 1;
    } else {
      opacity = interpolate(frame, [scene.endFrame - FADE, scene.endFrame], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.ease),
      });
    }
  }

  // First scene fades in during the tail of the last scene for seamless looping
  if (isFirst && frame >= TOTAL - FADE) {
    opacity = interpolate(frame, [TOTAL - FADE, TOTAL], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.ease),
    });
  }

  // Keep last scene hidden once it ends
  if (isLast && frame < FADE) {
    opacity = 0;
  }

  if (opacity <= 0.001) return null;

  const progressFrame =
    isFirst && frame >= TOTAL - FADE ? frame - TOTAL : Math.max(0, Math.min(duration, local));

  const t = interpolate(progressFrame, [-FADE, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const scale = interpolate(t, [0, 1], [scene.scaleFrom, scene.scaleTo]);
  const tx = interpolate(t, [0, 1], [scene.panXFrom, scene.panXTo]);
  const ty = interpolate(t, [0, 1], [scene.panYFrom, scene.panYTo]);

  return (
    <AbsoluteFill style={{ opacity }}>
      <Img
        src={staticFile(scene.src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${scale}) translate3d(${tx}px, ${ty}px, 0)`,
        }}
      />
    </AbsoluteFill>
  );
}

export const HeroBackground = () => {
  const frame = useCurrentFrame();

  // Subtle 6-second cycle (180 frames) horizontal engineering scan line
  const scanProgress = (frame % 180) / 180;
  const scanY = interpolate(scanProgress, [0, 1], [-5, 105]);
  const scanOpacity = interpolate(scanProgress, [0, 0.15, 0.85, 1], [0, 0.24, 0.24, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#060709', overflow: 'hidden' }}>
      {SCENES.map((scene, index) => (
        <SceneLayer
          key={scene.src}
          scene={scene}
          frame={frame}
          isFirst={index === 0}
          isLast={index === SCENES.length - 1}
        />
      ))}

      {/* Subtle architectural scan beam */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: `${scanY}%`,
          height: '2px',
          opacity: scanOpacity,
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255,77,36,0.65) 50%, transparent 100%)',
          boxShadow: '0 0 18px rgba(255, 77, 36, 0.35)',
        }}
      />

      {/* Restrained vignette for overlay text contrast */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 80% 80% at 65% 45%, rgba(6,7,9,0.12) 0%, rgba(6,7,9,0.72) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
