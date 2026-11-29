import { useLayoutEffect, useMemo, useRef } from 'react';
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { useFrame } from '@react-three/fiber';
import { type Link } from './infrastructure';

function Batch({ links, road }: { links: Link[]; road: boolean }) {
  const mesh = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const instance = mesh.current;
    if (!instance) return;
    const from = new Vector3();
    const to = new Vector3();
    const midpoint = new Vector3();
    const direction = new Vector3();
    const size = new Vector3();
    const up = new Vector3(0, 1, 0);
    const rotation = new Quaternion();
    const transform = new Matrix4();
    const color = new Color();
    links.forEach((link, index) => {
      from.fromArray(link.from);
      to.fromArray(link.to);
      midpoint.copy(from).lerp(to, 0.5);
      direction.subVectors(to, from);
      const length = direction.length();
      rotation.setFromUnitVectors(up, direction.normalize());
      if (road) size.set(0.39, length + 0.06, 0.05);
      else {
        const diameter = link.type === 'power' ? 0.044 : 0.072;
        size.set(diameter, length + 0.025, diameter);
      }
      // Orient road width horizontally around the route, even when it runs east-west.
      if (road) {
        const side = new Vector3().crossVectors(up, direction).normalize();
        const normal = new Vector3().crossVectors(side, direction);
        rotation.setFromRotationMatrix(
          transform.makeBasis(side, direction, normal),
        );
      }
      instance.setMatrixAt(index, transform.compose(midpoint, rotation, size));
      instance.setColorAt(
        index,
        color.setHex(link.color).multiplyScalar(link.brightness),
      );
    });
    instance.instanceMatrix.needsUpdate = true;
    if (instance.instanceColor) instance.instanceColor.needsUpdate = true;
    instance.computeBoundingSphere();
  }, [links, road]);
  if (links.length === 0) return null;
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, links.length]}
      receiveShadow
    >
      {road ? <boxGeometry /> : <cylinderGeometry args={[0.5, 0.5, 1, 6]} />}
      <meshStandardMaterial color="white" roughness={0.91} />
    </instancedMesh>
  );
}

function Junctions({ links }: { links: Link[] }) {
  const mesh = useRef<InstancedMesh>(null);
  const joints = useMemo(() => {
    const endpoints = new Map<
      string,
      { count: number; link: Link; point: Link['from'] }
    >();
    for (const link of links) {
      for (const point of [link.from, link.to]) {
        const key = `${link.type}:${point.join(',')}`;
        const found = endpoints.get(key);
        if (found) found.count++;
        else endpoints.set(key, { count: 1, link, point });
      }
    }
    return [...endpoints.values()].filter(({ count }) => count > 1);
  }, [links]);
  useLayoutEffect(() => {
    const instance = mesh.current;
    if (!instance) return;
    const matrix = new Matrix4();
    const color = new Color();
    joints.forEach(({ link, point }, index) => {
      instance.setMatrixAt(index, matrix.makeTranslation(...point));
      instance.setColorAt(
        index,
        color.setHex(link.color).multiplyScalar(link.brightness),
      );
    });
    instance.instanceMatrix.needsUpdate = true;
    if (instance.instanceColor) instance.instanceColor.needsUpdate = true;
    instance.computeBoundingSphere();
  }, [joints]);
  if (!joints.length) return null;
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, joints.length]}
      receiveShadow
    >
      <sphereGeometry args={[0.053, 6, 4]} />
      <meshStandardMaterial color="white" roughness={0.7} />
    </instancedMesh>
  );
}

function FlowIndicators({ links, speed }: { links: Link[]; speed: number }) {
  const mesh = useRef<InstancedMesh>(null);
  const transform = useMemo(() => new Matrix4(), []);
  const phase = useRef(0);
  useFrame((_, delta) => {
    const instance = mesh.current;
    if (!instance) return;
    phase.current = (phase.current + delta * speed * 0.62) % 1;
    links.forEach(({ from, to }, index) => {
      const f = (phase.current + index * 0.618) % 1;
      instance.setMatrixAt(
        index,
        transform.makeTranslation(
          from[0] + (to[0] - from[0]) * f,
          from[1] + (to[1] - from[1]) * f + 0.06,
          from[2] + (to[2] - from[2]) * f,
        ),
      );
    });
    instance.instanceMatrix.needsUpdate = true;
  });
  if (!links.length) return null;
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, links.length]}
      frustumCulled={false}
    >
      <octahedronGeometry args={[0.041]} />
      <meshBasicMaterial color="#f8fff2" />
    </instancedMesh>
  );
}

export function Infrastructure({
  links,
  speed = 0,
}: {
  links: Link[];
  speed?: number;
}) {
  const roads = useMemo(
    () => links.filter(({ type }) => type === 'road'),
    [links],
  );
  const pipes = useMemo(
    () => links.filter(({ type }) => type !== 'road'),
    [links],
  );
  const active = useMemo(
    () =>
      pipes
        .filter(
          (link) =>
            link.flowing &&
            Math.hypot(link.to[0] - link.from[0], link.to[2] - link.from[2]) >
              0.2,
        )
        .slice(0, 192),
    [pipes],
  );
  return (
    <>
      <Batch links={roads} road />
      <Batch links={pipes} road={false} />
      <Junctions links={pipes} />
      <FlowIndicators links={active} speed={speed} />
    </>
  );
}
