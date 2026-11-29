import { Suspense } from 'react';
import { Bounds, Grid, OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import type { BuildingModelSettings } from '@mars/simulation';
import { GltfModel, ModelFallback } from './world3d/Buildings';

export function ModelPreview({
  model,
  onClips,
}: {
  model: BuildingModelSettings;
  onClips: (names: string[]) => void;
}) {
  return (
    <div aria-label="Interactive model preview" style={{ height: 240 }}>
      <ModelFallback fallback={<p>Model preview could not load.</p>}>
        <Canvas camera={{ position: [3, 2, 3], fov: 45 }} dpr={1}>
          <ambientLight intensity={1.6} />
          <directionalLight position={[3, 5, 2]} intensity={2} />
          <Grid args={[8, 8]} />
          <Suspense fallback={null}>
            <Bounds fit clip observe margin={1.4}>
              <GltfModel
                url={`/api/admin/assets/${model.asset}`}
                settings={model}
                onClips={onClips}
                operating
              />
            </Bounds>
          </Suspense>
          <OrbitControls makeDefault />
        </Canvas>
      </ModelFallback>
    </div>
  );
}
