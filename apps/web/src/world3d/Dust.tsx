import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { hash, type Tile } from '@mars/simulation';
import { InstancedMesh, Matrix4 } from 'three';

const count = 48;
const spread = 32;

export function Dust({
  elevation,
  center,
  seed,
  speed,
}: {
  center: Tile;
  elevation: number;
  seed: number;
  speed: number;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const time = useRef(0);
  const matrix = useMemo(() => new Matrix4(), []);
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        x: ((hash(seed, index, 1) % 1000) / 1000) * spread,
        y: 0.35 + ((hash(seed, index, 2) % 1000) / 1000) * 4,
        z: ((hash(seed, index, 3) % 1000) / 1000) * spread,
      })),
    [seed],
  );
  function update(delta: number) {
    const instance = mesh.current;
    if (!instance) return;
    time.current += delta * speed * 0.36;
    particles.forEach(({ x, y, z }, index) => {
      const wind = time.current * (0.8 + (index % 5) * 0.15);
      instance.setMatrixAt(
        index,
        matrix.makeTranslation(
          ((x + wind) % spread) - spread / 2,
          y + Math.sin(time.current + index) * 0.18,
          z - spread / 2,
        ),
      );
    });
    instance.instanceMatrix.needsUpdate = true;
  }
  useLayoutEffect(() => update(0));
  useFrame((_, delta) => {
    if (speed) update(delta);
  });
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, count]}
      position={[center.x, elevation, center.y]}
      frustumCulled={false}
    >
      <tetrahedronGeometry args={[0.034, 0]} />
      <meshBasicMaterial
        color="#d7a17d"
        opacity={0.34}
        transparent
        depthWrite={false}
      />
    </instancedMesh>
  );
}
