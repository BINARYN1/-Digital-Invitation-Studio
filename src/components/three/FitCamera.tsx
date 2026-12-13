import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface FitCameraProps {
  /** World-space width that must stay visible. */
  width: number;
  /** World-space height that must stay visible. */
  height: number;
  /** Extra distance so the subject never touches the edge. */
  padding?: number;
}

/**
 * A perspective camera's vertical FOV is fixed, so a tall narrow viewport shows a
 * much smaller slice of the world horizontally. This pulls the camera back until
 * both the required width and height fit, which keeps the envelope and book fully
 * visible on phones instead of cropping them.
 */
export function FitCamera({ width, height, padding = 0.6 }: FitCameraProps) {
  const { camera, size } = useThree();

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const halfFov = (cam.fov * Math.PI) / 360;
    const tangent = Math.tan(halfFov);
    const aspect = size.width / Math.max(1, size.height);
    const distanceForWidth = width / 2 / Math.max(0.0001, tangent * aspect);
    const distanceForHeight = height / 2 / tangent;
    cam.position.z = Math.max(distanceForWidth, distanceForHeight) + padding;
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height, width, height, padding]);

  return null;
}
