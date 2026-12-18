import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { reportError } from '../../lib/errors';
import * as THREE from 'three';
import type { Invitation } from '../../lib/types';
import {
  createCoverTexture,
  createEndpaperTexture,
  createPageTexture,
  type PageKind,
} from './textures';
import { FitCamera } from './FitCamera';
import { useInView } from '../../hooks/useInView';
import type { QualityProfile } from '../../lib/quality';

const PAGE_W = 1.86;
const PAGE_H = 2.58;
const PAGES: PageKind[] = ['names', 'message', 'details', 'program'];

interface LeafProps {
  invitation: Invitation;
  index: number;
  current: number;
  kind: PageKind;
  segments: number;
  endpaper: THREE.Texture | null;
  quality: QualityProfile;
  /** Timeline-controlled: `current` is continuous and must not lag behind. */
  controlled?: boolean;
}

/**
 * One physical sheet. It rotates around the spine while its vertices bend, so the
 * paper curls instead of swinging like a rigid board.
 */
function Sheet({ invitation, index, current, kind, segments, endpaper, quality, controlled = false }: LeafProps) {
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const progress = useRef(0);
  const frame = useRef(0);
  const flat = quality.material === 'lambert';

  const textureOptions = useMemo(
    () => ({ scale: quality.textureScale, anisotropy: quality.anisotropy }),
    [quality.textureScale, quality.anisotropy],
  );

  const texture = useMemo(
    () => createPageTexture(invitation, kind, textureOptions),
    [invitation, kind, textureOptions],
  );
  useEffect(() => () => texture?.dispose(), [texture]);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, segments, 1);
    geo.translate(PAGE_W / 2, 0, 0);
    return geo;
  }, [segments]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    const target = controlled
      ? Math.min(1, Math.max(0, current - index))
      : current > index
        ? 1
        : 0;
    progress.current = controlled
      ? target
      : THREE.MathUtils.damp(progress.current, target, 4, delta);
    if (group.current) {
      group.current.rotation.y = -Math.PI * progress.current;
      group.current.position.y = Math.sin(progress.current * Math.PI) * 0.07;
    }

    if (!mesh.current) return;
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const bend = Math.sin(progress.current * Math.PI) * 0.36;
    for (let i = 0; i < position.count; i += 1) {
      const normalized = position.getX(i) / PAGE_W;
      position.setZ(i, bend * Math.pow(normalized, 1.6));
    }
    position.needsUpdate = true;
    // Recomputing normals is the expensive part of the curl; on weaker devices
    // every third frame is visually indistinguishable and much cheaper.
    frame.current += 1;
    if (frame.current % Math.max(1, quality.normalsEvery) === 0) {
      geometry.computeVertexNormals();
    }
  });

  return (
    <group ref={group} position={[-PAGE_W / 2, 0, 0.012 + index * 0.006]}>
      <mesh ref={mesh} geometry={geometry} castShadow>
        {flat ? (
          <meshLambertMaterial
            map={texture ?? undefined}
            color={texture ? '#ffffff' : invitation.design.palette.paper}
            side={THREE.FrontSide}
          />
        ) : (
          <meshStandardMaterial
            map={texture ?? undefined}
            color={texture ? '#ffffff' : invitation.design.palette.paper}
            roughness={0.95}
            side={THREE.FrontSide}
          />
        )}
      </mesh>
      <mesh geometry={geometry} position={[0, 0, -0.002]} rotation={[0, Math.PI, 0]}>
        <meshStandardMaterial
          map={endpaper ?? undefined}
          color={invitation.design.palette.paper}
          roughness={0.97}
          side={THREE.FrontSide}
        />
      </mesh>
    </group>
  );
}

interface CoverProps {
  invitation: Invitation;
  opened: boolean;
  /** One invitation timeline progress ref; when present the cover follows it. */
  timeline?: { current: number };
  segments: number;
  endpaper: THREE.Texture | null;
  quality: QualityProfile;
  onProgress: (value: number) => void;
}

/** Front cover: a real board with printed face, inner lining and a hanging ribbon. */
function Cover({ invitation, opened, timeline, segments, endpaper, quality, onProgress }: CoverProps) {
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const progress = useRef(0);
  const frame = useRef(0);
  const flat = quality.material === 'lambert';

  const textureOptions = useMemo(
    () => ({ scale: quality.textureScale, anisotropy: quality.anisotropy }),
    [quality.textureScale, quality.anisotropy],
  );

  const texture = useMemo(
    () => createCoverTexture(invitation, textureOptions),
    [invitation, textureOptions],
  );
  useEffect(() => () => texture?.dispose(), [texture]);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, segments, 1);
    geo.translate(PAGE_W / 2, 0, 0);
    return geo;
  }, [segments]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (timeline) {
      progress.current = Math.min(1, Math.max(0, timeline.current));
    } else {
      progress.current = THREE.MathUtils.damp(progress.current, opened ? 1 : 0, 2.6, delta);
    }
    onProgress(progress.current);

    if (group.current) {
      group.current.rotation.y = -Math.PI * progress.current;
    }

    if (!mesh.current) return;
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const bend = Math.sin(progress.current * Math.PI) * 0.16;
    for (let i = 0; i < position.count; i += 1) {
      const normalized = position.getX(i) / PAGE_W;
      position.setZ(i, bend * Math.pow(normalized, 1.7));
    }
    position.needsUpdate = true;
    // Recomputing normals is the expensive part of the curl; on weaker devices
    // every third frame is visually indistinguishable and much cheaper.
    frame.current += 1;
    if (frame.current % Math.max(1, quality.normalsEvery) === 0) {
      geometry.computeVertexNormals();
    }
  });

  return (
    <group ref={group} position={[-PAGE_W / 2, 0, 0.062]}>
      <mesh ref={mesh} geometry={geometry} castShadow>
        {flat ? (
          <meshLambertMaterial
            map={texture ?? undefined}
            color={texture ? '#ffffff' : invitation.design.palette.accent}
            side={THREE.FrontSide}
          />
        ) : (
          <meshStandardMaterial
            map={texture ?? undefined}
            color={texture ? '#ffffff' : invitation.design.palette.accent}
            roughness={0.62}
            metalness={0.05}
            side={THREE.FrontSide}
          />
        )}
      </mesh>
      <mesh geometry={geometry} position={[0, 0, -0.006]} rotation={[0, Math.PI, 0]}>
        <meshStandardMaterial
          map={endpaper ?? undefined}
          color={invitation.design.palette.paper}
          roughness={0.96}
          side={THREE.FrontSide}
        />
      </mesh>
    </group>
  );
}

function Book({
  invitation,
  opened,
  page = 0,
  timeline,
  quality,
}: {
  invitation: Invitation;
  opened: boolean;
  page?: number;
  timeline?: { current: number };
  quality: QualityProfile;
}) {
  const { palette } = invitation.design;
  const segments = quality.segments;
  const group = useRef<THREE.Group>(null);
  const leftBase = useRef<THREE.MeshStandardMaterial>(null);
  const ribbon = useRef<THREE.Mesh>(null);
  const openRef = useRef(0);

  const endpaper = useMemo(
    () =>
      quality.tier === 'performance'
        ? null
        : createEndpaperTexture(invitation, {
            scale: quality.textureScale,
            anisotropy: quality.anisotropy,
          }),
    [invitation, quality.tier, quality.textureScale, quality.anisotropy],
  );
  useEffect(() => () => endpaper?.dispose(), [endpaper]);

  useFrame((state, delta) => {
    const openValue = timeline
      ? Math.min(1, Math.max(0, timeline.current))
      : openRef.current;
    if (timeline) openRef.current = openValue;
    if (group.current) {
      // Closed book sits centred; as the cover opens the spread recentres.
      const targetX = -(PAGE_W / 2) * (1 - openValue);
      group.current.position.x = THREE.MathUtils.damp(group.current.position.x, targetX, 2.6, delta);
      group.current.rotation.z = THREE.MathUtils.damp(
        group.current.rotation.z,
        Math.sin(openRef.current * Math.PI) * 0.01,
        3,
        delta,
      );
    }
    if (leftBase.current) {
      leftBase.current.opacity = openRef.current;
      leftBase.current.visible = openRef.current > 0.02;
    }
    if (ribbon.current) {
      ribbon.current.rotation.x =
        Math.sin(state.clock.elapsedTime * 0.9) * 0.05 - 0.02;
    }
  });

  return (
    <group ref={group} rotation={[-0.16, 0, 0]} scale={0.98} position={[0, 0, 0]}>
      {/* Page block under the sheets gives the book its thickness */}
      <mesh position={[0, 0, -0.01]}>
        <boxGeometry args={[PAGE_W * 2 + 0.06, PAGE_H + 0.05, 0.1]} />
        <meshStandardMaterial color={palette.paper} roughness={0.96} />
      </mesh>

      {/* Bottom board */}
      <mesh position={[0, 0, -0.07]} castShadow>
        <boxGeometry args={[PAGE_W * 2 + 0.12, PAGE_H + 0.12, 0.05]} />
        <meshStandardMaterial color={palette.ink} roughness={0.74} />
      </mesh>
      <mesh position={[0, 0, -0.098]}>
        <boxGeometry args={[PAGE_W * 2 + 0.18, PAGE_H + 0.18, 0.012]} />
        <meshStandardMaterial color={palette.accent} roughness={0.6} metalness={0.18} />
      </mesh>

      {/* Left base: the inside of the back cover, fades in as the book opens */}
      <mesh position={[-PAGE_W / 2, 0, -0.036]}>
        <planeGeometry args={[PAGE_W - 0.02, PAGE_H - 0.02]} />
        <meshStandardMaterial
          ref={leftBase}
          map={endpaper ?? undefined}
          color={palette.paper}
          roughness={0.97}
          transparent
          opacity={0}
        />
      </mesh>

      {/* Spine */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[0.07, PAGE_H + 0.06, 0.11]} />
        <meshStandardMaterial color={palette.accent} roughness={0.62} metalness={0.1} />
      </mesh>

      {/* Ribbon marker */}
      <mesh
        ref={ribbon}
        position={[0, -PAGE_H * 0.36, -0.06]}
        visible={quality.tier !== 'performance'}
      >
        <planeGeometry args={[0.09, 0.42]} />
        <meshStandardMaterial color={palette.accent} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>

      {PAGES.map((kind, index) => (
        <Sheet
          key={kind}
          invitation={invitation}
          index={index}
          current={
            timeline
              ? Math.min(PAGES.length, Math.max(0, (timeline.current - 0.4) / 0.6) * PAGES.length)
              : page
          }
          kind={kind}
          segments={segments}
          endpaper={endpaper}
          quality={quality}
          controlled={Boolean(timeline)}
        />
      ))}

      <Cover
        invitation={invitation}
        opened={opened}
        timeline={timeline}
        segments={segments}
        endpaper={endpaper}
        quality={quality}
        onProgress={(value) => {
          openRef.current = value;
        }}
      />
    </group>
  );
}

export function BookScene({
  invitation,
  opened,
  page = 0,
  progress,
  quality,
  onReady,
  onFail,
}: {
  invitation: Invitation;
  opened: boolean;
  page?: number;
  /** The invitation's one timeline: cover and pages follow this ref directly. */
  progress?: { current: number };
  quality: QualityProfile;
  onReady?: () => void;
  onFail?: () => void;
}) {
  const { ref, active } = useInView<HTMLDivElement>();
  const shadows = quality.shadows;
  // Unmounting the canvas disposes its WebGL context and can emit a late
  // `webglcontextlost`. That is normal teardown, not a scene failure.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  return (
    <div ref={ref} className="scene-canvas">
      <Canvas
        frameloop={active ? 'always' : 'never'}
        performance={{ min: 0.6 }}
        shadows={shadows}
        dpr={quality.dpr}
        camera={{ position: [0, 0.1, 5.2], fov: 32 }}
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
                action: 'book-scene-context-lost',
              });
              onFail?.();
            },
            { once: true },
          );
          onReady?.();
        }}
        style={{ background: 'transparent' }}
      >
        <FitCamera width={4.4} height={3.2} />
        <ambientLight intensity={0.95} />
        <directionalLight
          position={[2.5, 4, 4]}
          intensity={1.4}
          castShadow={shadows}
          shadow-mapSize-width={quality.shadowMapSize}
          shadow-mapSize-height={quality.shadowMapSize}
          shadow-camera-left={-4}
          shadow-camera-right={4}
          shadow-camera-top={4}
          shadow-camera-bottom={-4}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[-3, 1, 2]} intensity={0.55} color="#ffe6c8" />
        <Book
          invitation={invitation}
          opened={opened}
          page={page}
          timeline={progress}
          quality={quality}
        />

        {shadows ? (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.42, 0.1]} receiveShadow>
            <planeGeometry args={[16, 16]} />
            <shadowMaterial transparent opacity={0.16} />
          </mesh>
        ) : null}
      </Canvas>
    </div>
  );
}
