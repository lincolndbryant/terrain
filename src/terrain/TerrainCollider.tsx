import { useState, useRef, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RigidBody, TrimeshCollider } from "@react-three/rapier";
import { sampleGroundHeight } from "../buildings/buildingPads.js";
import { sampleTerrainHeight } from "./terrainHeight.js";
import {
  TERRAIN_TILE_SIZE,
  TERRAIN_SEGMENTS,
  TERRAIN_REGEN_DISTANCE,
  TERRAIN_SNAP_GRID,
} from "../constants.js";
import {
  findHoles,
  getHoleAtPoint,
  HoleData,
  HOLE_DEPTH,
} from "../objects/holeLocations.js";

// Uses a TrimeshCollider built from the EXACT same vertex grid and TL-BR diagonal
// split as the visual terrain, eliminating any physics/visual surface mismatch.

const N = TERRAIN_SEGMENTS + 1;
const HALF = TERRAIN_TILE_SIZE / 2;
const STEP = TERRAIN_TILE_SIZE / TERRAIN_SEGMENTS;
const INDEX_COUNT = TERRAIN_SEGMENTS * TERRAIN_SEGMENTS * 6;

type TrimeshData = { vertices: Float32Array; indices: Uint32Array };

const buildTrimesh = (
  cx: number,
  cz: number,
  holes: HoleData[],
  pads: boolean,
): TrimeshData => {
  const sampleHeight = pads ? sampleGroundHeight : sampleTerrainHeight;
  const vertices = new Float32Array(N * N * 3);
  for (let zi = 0; zi < N; zi++) {
    for (let xi = 0; xi < N; xi++) {
      const worldX = cx - HALF + xi * STEP;
      const worldZ = cz - HALF + zi * STEP;
      const base = (xi + zi * N) * 3;
      let y = sampleHeight(worldX, worldZ);
      const hole = getHoleAtPoint(worldX, worldZ, holes);
      if (hole) {
        y = hole.cy - HOLE_DEPTH;
      }
      vertices[base] = worldX - cx;
      vertices[base + 1] = y;
      vertices[base + 2] = worldZ - cz;
    }
  }

  const indices = new Uint32Array(INDEX_COUNT);
  let ii = 0;
  for (let zi = 0; zi < TERRAIN_SEGMENTS; zi++) {
    for (let xi = 0; xi < TERRAIN_SEGMENTS; xi++) {
      const tl = xi + zi * N;
      const tr = xi + 1 + zi * N;
      const bl = xi + (zi + 1) * N;
      const br = xi + 1 + (zi + 1) * N;
      // TL-BR diagonal, CCW from above → normals point up (matches visual terrain)
      indices[ii++] = tl;
      indices[ii++] = br;
      indices[ii++] = tr;
      indices[ii++] = tl;
      indices[ii++] = bl;
      indices[ii++] = br;
    }
  }

  return { vertices, indices };
};

type TileCenter = { cx: number; cz: number };

type TerrainColliderProps = {
  /** Must match the `pads` prop of the Terrain it sits under. */
  pads?: boolean;
  /** Must match the `holes` prop of the Terrain it sits under. */
  holes?: boolean;
};

const TerrainCollider = ({
  pads = false,
  holes = false,
}: TerrainColliderProps) => {
  const { camera } = useThree();
  const [center, setCenter] = useState<TileCenter>({ cx: 0, cz: 0 });
  const centerRef = useRef(center);
  const { cx, cz } = center;
  const mesh = useMemo(
    () => buildTrimesh(cx, cz, holes ? findHoles(cx, cz) : [], pads),
    [cx, cz, pads, holes],
  );

  useFrame(() => {
    const dx = camera.position.x - centerRef.current.cx;
    const dz = camera.position.z - centerRef.current.cz;
    if (dx * dx + dz * dz < TERRAIN_REGEN_DISTANCE * TERRAIN_REGEN_DISTANCE) {
      return;
    }
    const next: TileCenter = {
      cx: Math.round(camera.position.x / TERRAIN_SNAP_GRID) * TERRAIN_SNAP_GRID,
      cz: Math.round(camera.position.z / TERRAIN_SNAP_GRID) * TERRAIN_SNAP_GRID,
    };
    centerRef.current = next;
    setCenter(next);
  });

  return (
    <RigidBody
      key={`${cx}:${cz}:${pads}:${holes}`}
      type="fixed"
      position={[cx, 0, cz]}
      colliders={false}
    >
      <TrimeshCollider args={[mesh.vertices, mesh.indices]} />
    </RigidBody>
  );
};

export default TerrainCollider;
