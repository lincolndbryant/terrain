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

### `<Terrain>` props

| Prop       | Default         | Description                                                                                                    |
| ---------- | --------------- | -------------------------------------------------------------------------------------------------------------- |
| `strategy` | `earthStrategy` | Palette and surface look: `earthStrategy`, `marsStrategy`, `oceanFloorStrategy`, or your own `TerrainStrategy` |
| `pads`     | `false`         | Flatten the ground where buildings would stand                                                                 |
| `holes`    | `false`         | Sink golf holes into low ground                                                                                |

`roughness` and `metalness` come from the strategy. Sky and fog colors are yours to apply, as above.

### Physics

Requires [`@react-three/rapier`](https://github.com/pmndrs/react-three-rapier):

```bash
npm install @react-three/rapier
```

```tsx
import { Physics } from "@react-three/rapier";
import { TerrainCollider } from "@ourizon/terrain/rapier";

<Physics>
  <TerrainCollider />
</Physics>;
```

Give `TerrainCollider` the same `pads` and `holes` values as `Terrain`.

### Height sampling

`sampleTerrainHeight(x, z)` returns the height at a world position. Use `sampleGroundHeight(x, z)` when `pads` is on. Neither accounts for holes.

## Development

```bash
npm run dev        # demo app
npm run build:lib  # package output in lib/
```

## License

MIT
