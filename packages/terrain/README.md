# @ourizon/terrain

Infinite procedural terrain for [react-three-fiber](https://github.com/pmndrs/react-three-fiber). The tile follows the camera and is rebuilt in place, so you can travel in any direction.

## Install

```bash
npm install @ourizon/terrain three @react-three/fiber react react-dom
```

## Usage

```tsx
import { Canvas } from "@react-three/fiber";
import { Terrain, earthStrategy } from "@ourizon/terrain";

const Scene = () => (
  <Canvas camera={{ position: [0, 20, 40], far: 700 }}>
    <color attach="background" args={[earthStrategy.skyColor]} />
    <fog attach="fog" args={[earthStrategy.fogColor, 150, 300]} />
    <ambientLight intensity={0.5} />
    <directionalLight position={[60, 80, 40]} intensity={1.6} />
    <Terrain strategy={earthStrategy} />
  </Canvas>
);
```

The tile is finite, so keep fog enabled to hide its edge.

## `<Terrain>` props

- `strategy` (required): `earthStrategy`, `marsStrategy`, `oceanFloorStrategy`, or your own `TerrainStrategy`. Sky and fog colors are yours to apply, as above.
- `heightOverride(x, z)`: return a height to replace the terrain's, or `null` to keep it.
- `quadColorOverride(x, z)`: return an RGB color for a quad, or `null` to keep the strategy's.
- `onTileCenter(x, z)`: called when the tile is built around a new center.

## Physics

Requires [`@react-three/rapier`](https://github.com/pmndrs/react-three-rapier):

```bash
npm install @react-three/rapier
```

```tsx
import { Physics } from "@react-three/rapier";
import { TerrainCollider } from "@ourizon/terrain/physics";

<Physics>
  <TerrainCollider />
</Physics>;
```

Give `TerrainCollider` the same `heightOverride` as `Terrain`.

## Also exported

- `KeyboardMovement`: arrow-key movement for a camera driven by `OrbitControls`; pass it `controlsRef`.
- `sampleTerrainHeight(x, z)`: the height at a world position.
- `perlin`, `fractalNoise`, and the terrain and camera constants.

## License

MIT
