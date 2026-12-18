import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { reportError } from '../../lib/errors';
import * as THREE from 'three';
import type { Invitation } from '../../lib/types';
import {
  createCardTexture,
  createEndpaperTexture,
  createSealTexture,
} from './textures';
import { FitCamera } from './FitCamera';
import { useInView } from '../../hooks/useInView';
import type { QualityProfile } from '../../lib/quality';

interface EnvelopeProps {
  invitation: Invitation;
  opened: boolean;
  quality: QualityProfile;
  /**
   * The invitation's one timeline can own the gesture. When it does, the scene
   * reads this ref instead of running a second clock of its own.
   */
  progress?: { current: number };
}

interface SceneProps extends EnvelopeProps {
  onReady?: () => void;
  onFail?: () => void;
  /** Called once the card has settled and the guest has had a beat to read it. */
  onSettled?: () => void;
}

/* ---------- dimensions (world units) ---------- */

const W = 3;
const H = 2.04;
const PAPER = 0.028;
const FLAP_DEPTH = H * 0.66;
const PIVOT_Y = H / 2;
const PIVOT_Z = 0.032;
/** Front pocket is shorter than the body: the slot the card leaves through. */
const POCKET_H = H * 0.87;
const POCKET_Y = -0.095;
/** Card rests fully behind the pocket while closed, top edge just under the slot. */
const CARD_START_Y = -0.16;

/**
 * The envelope opening, as one continuous physical gesture.
 *
 * Geometry is built like stationery, not like a card trick:
 *   · the body is a paper back plus a shorter front pocket, so the card can
 *     actually leave through the top slot;
 *   · the flap is a thin extruded sheet hinged on the top fold line, with a
 *     lining face behind it;
 *   · the wax seal sits on the body, not on the flap, so the flap peels away
 *     from it and the wax stays put until it falls.
 *
 * Every part reads one damped value, `open`, and owns its own time window in
 * that value. Nothing jumps: the seal breaks, the flap swings, the lining
 * shows, the card rises, then comes forward and settles.
 */
function Envelope({ invitation, opened, quality, progress, onSettled }: EnvelopeProps & { onSettled?: () => void }) {
  const root = useRef<THREE.Group>(null);
  const flap = useRef<THREE.Group>(null);
  const card = useRef<THREE.Group>(null);
  const seal = useRef<THREE.Group>(null);
  const lining = useRef<THREE.Mesh>(null);
  const liningMat = useRef<THREE.MeshStandardMaterial>(null);
  const { palette } = invitation.design;

  const textureOptions = useMemo(
    () => ({ scale: quality.textureScale, anisotropy: quality.anisotropy }),
    [quality.textureScale, quality.anisotropy],
  );
  const detail = quality.tier !== 'performance';
  const shadows = quality.shadows;

  const cardTexture = useMemo(
    () => createCardTexture(invitation, textureOptions),
    [invitation, textureOptions],
  );
  const sealTexture = useMemo(
    () => createSealTexture(invitation, textureOptions),
    [invitation, textureOptions],
  );
  const liningTexture = useMemo(
    () => (detail ? createEndpaperTexture(invitation, textureOptions) : null),
    [detail, invitation, textureOptions],
  );
  useEffect(
    () => () => {
      cardTexture?.dispose();
      sealTexture?.dispose();
      liningTexture?.dispose();
    },
    [cardTexture, sealTexture, liningTexture],
  );

  // Flap: a thin sheet hinged on the top fold line. The shape runs downward
  // from the pivot, so rotating it about X lifts the tip up and over the back.
  const flapGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-W / 2, 0);
    shape.lineTo(W / 2, 0);
    shape.lineTo(0, -FLAP_DEPTH);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.0015,
      bevelSize: 0.006,
      bevelSegments: 1,
      curveSegments: 1,
    });
    geometry.translate(0, 0, -0.006);
    return geometry;
  }, []);

  // Card face: a reversible triangle for the flap's inner lining.
  const flapInnerGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-W / 2 + 0.03, 0);
    shape.lineTo(W / 2 - 0.03, 0);
    shape.lineTo(0, -FLAP_DEPTH + 0.05);
    shape.closePath();
    return new THREE.ShapeGeometry(shape, 1);
  }, []);

  useEffect(
    () => () => {
      flapGeometry.dispose();
      flapInnerGeometry.dispose();
    },
    [flapGeometry, flapInnerGeometry],
  );

  const open = useRef(0);
  const settledAt = useRef<number | null>(null);
  const reported = useRef(false);
  const onSettledRef = useRef(onSettled);
  onSettledRef.current = onSettled;

  useFrame((state, delta) => {
    // Keep real time at any frame rate; only a return from a background tab is
    // capped, so the paper never teleports through half the gesture.
    const step = Math.min(delta, 0.1);
    if (progress) {
      open.current = THREE.MathUtils.clamp(progress.current, 0, 1);
    } else {
      // A fixed 6 s gesture: time, not a spring, so every stage lands where it
      // was designed even on a slow phone.
      open.current = THREE.MathUtils.clamp(
        open.current + (opened ? step / 6 : -step / 0.8),
        0,
        1,
      );
    }
    const t = open.current;
    const win = (from: number, to: number) => THREE.MathUtils.smoothstep(t, from, to);

    const sealRise = win(0.0, 0.05);
    const sealBreak = win(0.05, 0.13);
    const flapT = win(0.1, 0.3);
    const liningT = win(0.14, 0.26);
    const cardRise = win(0.3, 0.62);
    const cardOut = win(0.62, 0.88);
    const stageBack = win(0.4, 1);

    if (root.current) {
      // Pointer parallax only while the envelope is still closed: once the
      // gesture starts, the object must stay predictable.
      const parallax = 1 - Math.min(1, sealRise * 3);
      // A small three-quarter view: paper thickness, the flap's swing and the
      // card's depth all read far better than from a dead-on camera.
      root.current.rotation.y = THREE.MathUtils.damp(
        root.current.rotation.y,
        0.16 + state.pointer.x * 0.05 * parallax,
        2.2,
        step,
      );
      root.current.rotation.x = THREE.MathUtils.damp(
        root.current.rotation.x,
        -0.18 + state.pointer.y * 0.03 * parallax + 0.05 * stageBack,
        2.2,
        step,
      );
      root.current.position.y = THREE.MathUtils.damp(
        root.current.position.y,
        -0.02 - 0.16 * stageBack,
        2,
        step,
      );
      root.current.position.z = THREE.MathUtils.damp(
        root.current.position.z,
        -0.24 * stageBack,
        2,
        step,
      );
      const scale = THREE.MathUtils.damp(root.current.scale.x, 1 - 0.035 * stageBack, 2, step);
      root.current.scale.setScalar(scale);
    }

    // 2–4. The seal swells a little, then gives way and slides off the paper.
    if (seal.current) {
      const grow = 1 + 0.07 * sealRise;
      const shrink = 1 - 0.45 * sealBreak;
      seal.current.scale.setScalar(grow * shrink);
      seal.current.position.y = -FLAP_DEPTH + PIVOT_Y + 0.16 - 0.3 * sealBreak;
      seal.current.position.z = PIVOT_Z + 0.03 + 0.02 * sealRise - 0.02 * sealBreak;
      seal.current.rotation.z = 0.5 * sealBreak;
      seal.current.visible = shrink > 0.56;
    }

    // 4–5. The flap turns on its real hinge, revealing its lining.
    if (flap.current) {
      // 2.3 rad (about 132°): the flap stands open behind the body, its lining
      // facing the guest, and stays inside the camera frame. Past ~2.6 rad it
      // would swing behind the back board and be cropped at the top.
      flap.current.rotation.x = 2.3 * flapT;
    }

    if (liningMat.current) {
      liningMat.current.opacity = liningT;
    }
    if (lining.current) {
      lining.current.visible = liningT > 0.01;
    }

    // 6–8. The card rises through the slot, then travels to the camera.
    if (card.current) {
      const y = CARD_START_Y + 0.82 * cardRise + 0.12 * cardOut;
      const z = -0.012 + 0.02 * cardRise + 0.85 * cardOut;
      card.current.position.set(0, y, z);
      card.current.rotation.x = 0.02 * (1 - cardOut);
      card.current.rotation.z = 0;
      card.current.scale.setScalar(1 + 0.06 * cardOut);
    }

    // 9. Report once, after a short hold on the readable card. A controlled
    // scene hands the timing to the invitation's timeline instead.
    if (!progress && opened && t > 0.96 && !reported.current) {
      if (settledAt.current === null) settledAt.current = state.clock.elapsedTime;
      if (state.clock.elapsedTime - settledAt.current > 0.45) {
        reported.current = true;
        onSettledRef.current?.();
      }
    }
    if (!opened) {
      settledAt.current = null;
      reported.current = false;
    }
  });

  const paperColor = palette.paper;
  const pocketColor = palette.surface;

  return (
    <group ref={root} position={[0, -0.02, 0]}>
      {/* Back board: the thickness of the envelope reads on the lit edge. */}
      <mesh position={[0, 0, -0.045]} receiveShadow={shadows}>
        <boxGeometry args={[W, H, PAPER]} />
        <meshStandardMaterial color={paperColor} roughness={0.93} metalness={0} />
      </mesh>

      {/* Inner lining, visible through the slot and inside the open flap. */}
      <mesh ref={lining} position={[0, 0.04, -0.026]} visible={false}>
        <planeGeometry args={[W - 0.06, H - 0.06]} />
        <meshStandardMaterial
          ref={liningMat}
          map={liningTexture ?? undefined}
          color={liningTexture ? '#ffffff' : palette.accent}
          roughness={0.95}
          metalness={0}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Front pocket: shorter than the body, so the card has a real exit. */}
      <mesh position={[0, POCKET_Y, 0.012]} receiveShadow={shadows}>
        <boxGeometry args={[W, POCKET_H, 0.018]} />
        <meshStandardMaterial color={pocketColor} roughness={0.92} metalness={0} />
      </mesh>

      {/* A hairline along the cut edge of the pocket. */}
      <mesh position={[0, POCKET_Y + POCKET_H / 2 - 0.004, 0.013]}>
        <boxGeometry args={[W - 0.02, 0.006, 0.02]} />
        <meshStandardMaterial color={palette.line} roughness={0.9} />
      </mesh>

      {/* Invitation card: a real paper slab with a printed face. */}
      <group ref={card} position={[0, CARD_START_Y, -0.012]}>
        <mesh>
          <boxGeometry args={[2.5, 1.7, 0.02]} />
          <meshStandardMaterial attach="material-0" color={paperColor} roughness={0.94} />
          <meshStandardMaterial attach="material-1" color={paperColor} roughness={0.94} />
          <meshStandardMaterial attach="material-2" color={paperColor} roughness={0.94} />
          <meshStandardMaterial attach="material-3" color={paperColor} roughness={0.94} />
          <meshStandardMaterial
            attach="material-4"
            map={cardTexture ?? undefined}
            color={cardTexture ? '#ffffff' : paperColor}
            roughness={0.95}
          />
          <meshStandardMaterial attach="material-5" color={paperColor} roughness={0.94} />
        </mesh>
      </group>

      {/* Flap, hinged on the top fold. */}
      <group ref={flap} position={[0, PIVOT_Y, PIVOT_Z]}>
        <mesh geometry={flapGeometry}>
          <meshStandardMaterial
            color={paperColor}
            roughness={0.9}
            metalness={0}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh
          geometry={flapInnerGeometry}
          position={[0, 0, -0.0085]}
          rotation={[0, Math.PI, 0]}
        >
          <meshStandardMaterial
            map={liningTexture ?? undefined}
            color={liningTexture ? '#ffffff' : palette.accent}
            roughness={0.96}
            metalness={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Wax seal: on the body, under the flap tip. */}
      <group
        ref={seal}
        position={[0, -FLAP_DEPTH + PIVOT_Y + 0.16, PIVOT_Z + 0.03]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <mesh castShadow={shadows} receiveShadow={shadows}>
          <cylinderGeometry args={[0.15, 0.163, 0.036, 48]} />
          <meshStandardMaterial color={palette.accent} roughness={0.42} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.0195, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.15, 48]} />
          <meshStandardMaterial
            map={sealTexture ?? undefined}
            color={sealTexture ? '#ffffff' : palette.accent}
            roughness={0.4}
            metalness={0.06}
          />
        </mesh>
      </group>
    </group>
  );
}

/** Very light paper dust, behind the envelope. Trimmed on weak devices. */
function Dust({ count, color }: { count: number; color: string }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const array = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      array[index * 3] = (Math.random() - 0.5) * 6.4;
      array[index * 3 + 1] = (Math.random() - 0.5) * 4.4;
      array[index * 3 + 2] = -0.8 - Math.random() * 1.6;
    }
    return array;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.16) * 0.05;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.014}
        color={color}
        transparent
        opacity={0.22}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export function EnvelopeScene({
  invitation,
  opened,
  quality,
  progress,
  onReady,
  onFail,
  onSettled,
}: SceneProps) {
  const { ref, active } = useInView<HTMLDivElement>();
  // Unmounting the canvas disposes its WebGL context and can emit a late
  // `webglcontextlost`. That is a normal teardown, not a scene failure.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const shadows = quality.shadows;
  const dust = quality.tier === 'high' ? quality.particles : 0;

  // Baked contact shadow: a soft gradient keeps the envelope on a surface on
  // every tier, including weak phones where real shadow maps are switched off.
  const groundShadow = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const gradient = ctx.createRadialGradient(128, 64, 6, 128, 64, 124);
    gradient.addColorStop(0, 'rgba(58, 48, 36, 0.55)');
    gradient.addColorStop(0.5, 'rgba(58, 48, 36, 0.22)');
    gradient.addColorStop(1, 'rgba(58, 48, 36, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 128);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }, []);

  useEffect(() => () => groundShadow?.dispose(), [groundShadow]);

  return (
    <div ref={ref} className="scene-canvas">
      <Canvas
        frameloop={active ? 'always' : 'never'}
        performance={{ min: 0.65 }}
        shadows={shadows ? 'soft' : false}
        dpr={quality.dpr}
        camera={{ position: [0, 0.22, 5.6], fov: 32 }}
        gl={{
          antialias: quality.antialias,
          alpha: true,
          powerPreference: quality.tier === 'performance' ? 'default' : 'high-performance',
          precision: quality.tier === 'performance' ? 'mediump' : 'highp',
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            'webglcontextlost',
            (event) => {
              if (!alive.current) return;
              event.preventDefault();
              reportError(new Error('WebGL context lost'), {
                area: '3d',
                action: 'envelope-scene-context-lost',
              });
              onFail?.();
            },
            { once: true },
          );
          onReady?.();
        }}
        style={{ background: 'transparent' }}
      >
        {/* Room for the open flap above and the card once it comes forward. */}
        <FitCamera width={4.2} height={4.0} padding={0.9} />

        {/* One consistent key light, a cool fill and a warm bounce. */}
        <ambientLight intensity={1.05} />
        <directionalLight
          position={[3.4, 4.6, 4.2]}
          intensity={1.15}
          color="#fff6e8"
          castShadow={shadows}
          shadow-mapSize-width={quality.shadowMapSize}
          shadow-mapSize-height={quality.shadowMapSize}
          shadow-camera-left={-2.5}
          shadow-camera-right={2.5}
          shadow-camera-top={2.5}
          shadow-camera-bottom={-2.5}
          shadow-camera-near={1}
          shadow-camera-far={16}
          shadow-bias={-0.0006}
          shadow-normalBias={0.035}
        />
        <directionalLight position={[-3.6, 1.4, 2.6]} intensity={0.42} color="#e9eef5" />
        <directionalLight position={[-1.2, -2.4, 1.8]} intensity={0.22} color="#ffe4c4" />

        <Envelope
          invitation={invitation}
          opened={opened}
          quality={quality}
          progress={progress}
          onSettled={onSettled}
        />

        {dust > 0 ? <Dust count={dust} color={invitation.design.palette.accent} /> : null}

        {groundShadow ? (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.46, 0.12]}>
            <planeGeometry args={[5.6, 3.1]} />
            <meshBasicMaterial
              map={groundShadow}
              transparent
              opacity={0.42}
              depthWrite={false}
            />
          </mesh>
        ) : null}
      </Canvas>
    </div>
  );
}
