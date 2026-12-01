import { useEffect, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { scrollState } from '../lib/scroll';

/**
 * Die 3D-Welt hinter der Website.
 *
 * Neun Stationen liegen hintereinander auf der Z-Achse. Die Scrollposition
 * steuert eine Kamera, die auf einer Kurve durch alle Stationen fliegt:
 * 0 Prolog (Armillarsphäre) · 1–2 Leitsatz/Über mich (Tor-Korridor) ·
 * 3 Edelmetalle (Barren) · 4 Immobilien (Skyline) · 5 Vermögensaufbau (Stufen) ·
 * 6 Zusammenarbeit (Netzwerk) · 7 Insights (Seiten) · 8 Kontakt (Horizont).
 */

const GOLD = '#C6A15B';
const GOLD_LIGHT = '#E5CC91';

type V3 = [number, number, number];
interface Key {
  /** Kameraposition */
  p: V3;
  /** Blickziel */
  l: V3;
  /** Mittelpunkt des Objekts dieser Station (für die Hochformat-Komposition) */
  focus?: V3;
}

const KEYS: Key[] = [
  { p: [0, 0.2, 11], l: [0.4, 0, 0], focus: [3.3, 0.1, 0] },
  { p: [0, 0, -26], l: [0, 0, -60] },
  { p: [0, 0.3, -72], l: [0, 0, -104] },
  { p: [-0.6, 0.9, -111], l: [-0.5, -0.2, -122], focus: [2.9, -0.4, -122] },
  { p: [1.8, 1.7, -148], l: [0.5, 0.1, -164], focus: [-3.2, -0.6, -164] },
  { p: [-0.4, 0.6, -190], l: [-0.4, 0.4, -202], focus: [3.0, 0.2, -202] },
  { p: [0, 0, -228], l: [0, 0.3, -244] },
  { p: [0, 0.4, -268], l: [0, 0, -286] },
  { p: [0, 0, -311], l: [0, 0.5, -334] },
];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function useGoldMaterial(roughness = 0.24) {
  return useMemo(
    () => new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness }),
    [roughness],
  );
}

/* ---------- Umgebung & Licht ---------- */

function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.5;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

/* ---------- Kameraflug ---------- */

function CameraRig() {
  const { camera, size } = useThree();
  const portrait = size.width / size.height < 0.85;
  const light = useRef<THREE.PointLight>(null);
  const smooth = useRef(0);
  const ambient = useRef(1);
  const tmpP = useMemo(() => new THREE.Vector3(), []);
  const tmpL = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(0.4, 0, 0), []);

  const { posCurve, lookCurve } = useMemo(() => {
    const ps: THREE.Vector3[] = [];
    const ls: THREE.Vector3[] = [];
    for (const k of KEYS) {
      const p = new THREE.Vector3(...k.p);
      const l = new THREE.Vector3(...k.l);
      if (portrait && k.focus) {
        // Hochformat: Objekt mittig ins obere Bilddrittel, Kamera weiter zurück
        const f = new THREE.Vector3(...k.focus);
        const dir = p.clone().sub(f);
        dir.x *= 0.25;
        p.copy(f).add(dir.multiplyScalar(1.5));
        l.copy(f).add(new THREE.Vector3(0, -1.5, 0));
      }
      ps.push(p);
      ls.push(l);
    }
    return {
      posCurve: new THREE.CatmullRomCurve3(ps, false, 'catmullrom', 0.5),
      lookCurve: new THREE.CatmullRomCurve3(ls, false, 'catmullrom', 0.5),
    };
  }, [portrait]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const cam = camera as THREE.PerspectiveCamera;
    const n = KEYS.length - 1;
    const target = scrollState.active ? THREE.MathUtils.clamp(scrollState.chapter, 0, n) : 0;
    smooth.current = THREE.MathUtils.damp(smooth.current, target, 3.2, dt);
    ambient.current = THREE.MathUtils.damp(ambient.current, scrollState.active ? 0 : 1, 2.5, dt);

    const t = THREE.MathUtils.clamp(smooth.current / n, 0, 1);
    posCurve.getPoint(t, tmpP);
    lookCurve.getPoint(t, tmpL);

    // Unterseiten ohne Kapitel: ruhige Totale auf die Armillarsphäre
    if (ambient.current > 0.001) {
      tmpP.lerp(new THREE.Vector3(-5.5, 1.6, 12.5), ambient.current);
      tmpL.lerp(new THREE.Vector3(3.3, 0.1, 0), ambient.current);
    }

    // sanfte Maus-Parallaxe
    tmpP.x += scrollState.pointerX * 0.45;
    tmpP.y += -scrollState.pointerY * 0.28;

    cam.position.copy(tmpP);
    look.lerp(tmpL, 1 - Math.exp(-dt * 6));
    cam.lookAt(look);

    // Geschwindigkeit: Brennweite öffnet sich, Kamera rollt minimal
    const speed = Math.min(Math.abs(scrollState.velocity), 90);
    const baseFov = portrait ? 60 : 48;
    const fov = THREE.MathUtils.damp(cam.fov, baseFov + speed * 0.16, 4, dt);
    if (Math.abs(fov - cam.fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    cam.rotation.z += THREE.MathUtils.clamp(scrollState.velocity * 0.0009, -0.06, 0.06);

    light.current?.position.copy(cam.position);
  });

  return <pointLight ref={light} color={GOLD_LIGHT} intensity={24} distance={34} decay={2} />;
}

/** Blendet eine Station aus, solange die Kamera weit entfernt ist (spart Draw Calls). */
function Station({ z, range = 85, children }: { z: number; range?: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ camera }) => {
    if (ref.current) ref.current.visible = Math.abs(camera.position.z - z) < range;
  });
  return <group ref={ref}>{children}</group>;
}

/* ---------- Goldstaub ---------- */

function Dust({ count }: { count: number }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => {
    const rnd = mulberry32(7);
    const pos = new Float32Array(count * 3);
    const scale = new Float32Array(count);
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * 30;
      pos[i * 3 + 1] = (rnd() - 0.5) * 17;
      pos[i * 3 + 2] = 22 - rnd() * 380;
      scale[i] = 0.4 + rnd() * rnd() * 1.6;
      phase[i] = rnd() * Math.PI * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aScale', new THREE.BufferAttribute(scale, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 46 },
      uColor: { value: new THREE.Color(GOLD_LIGHT) },
    }),
    [],
  );

  useFrame(({ clock, gl }) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = clock.elapsedTime;
    material.current.uniforms.uSize.value = 46 * gl.getPixelRatio();
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={/* glsl */ `
          attribute float aScale;
          attribute float aPhase;
          uniform float uTime;
          uniform float uSize;
          varying float vAlpha;
          void main() {
            vec3 p = position;
            p.y += sin(uTime * 0.22 + aPhase) * 0.35;
            p.x += cos(uTime * 0.17 + aPhase * 1.7) * 0.28;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            float d = -mv.z;
            gl_Position = projectionMatrix * mv;
            gl_PointSize = aScale * uSize / max(d, 0.5);
            float twinkle = 0.55 + 0.45 * sin(uTime * 1.3 + aPhase * 5.0);
            vAlpha = smoothstep(58.0, 14.0, d) * smoothstep(0.4, 3.0, d) * twinkle;
          }
        `}
        fragmentShader={/* glsl */ `
          uniform vec3 uColor;
          varying float vAlpha;
          void main() {
            float r = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, r);
            gl_FragColor = vec4(uColor, a * a * vAlpha * 0.8);
          }
        `}
      />
    </points>
  );
}

/* ---------- 0 · Prolog: Armillarsphäre ---------- */

function Armillary() {
  const gold = useGoldMaterial(0.22);
  const group = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const defs = useMemo(
    () => [
      { r: 1.55, tilt: [0.3, 0, 0.2], speed: 0.32 },
      { r: 1.95, tilt: [1.2, 0.4, 0], speed: -0.22 },
      { r: 2.35, tilt: [0.7, 0, 1.1], speed: 0.16 },
      { r: 2.8, tilt: [1.5, 0.9, 0.3], speed: -0.11 },
      { r: 3.15, tilt: [0.15, 0.2, 0.5], speed: 0.07 },
    ],
    [],
  );
  const anchor = useMemo(() => new THREE.Vector3(3.3, 0.1, 0), []);
  const ray = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock, camera, size }, dt) => {
    const t = clock.elapsedTime;
    // Solange der Prolog im Bild ist: Sphäre hinter dem Porträtrahmen ausrichten
    const frame = document.getElementById('hero-portrait');
    if (frame && frame.offsetParent !== null && scrollState.active && scrollState.chapter < 0.03) {
      const r = frame.getBoundingClientRect();
      ray
        .set(((r.left + r.width / 2) / size.width) * 2 - 1, -((r.top + r.height / 2) / size.height) * 2 + 1, 0.5)
        .unproject(camera)
        .sub(camera.position)
        .normalize();
      const k = -camera.position.z / ray.z;
      if (Number.isFinite(k) && k > 0) {
        anchor.set(
          THREE.MathUtils.clamp(camera.position.x + ray.x * k, 1.5, 8),
          THREE.MathUtils.clamp(camera.position.y + ray.y * k, -1.5, 1.5),
          0,
        );
      }
    }
    if (group.current) {
      group.current.position.x = THREE.MathUtils.damp(group.current.position.x, anchor.x, 2.5, dt);
      group.current.position.y = THREE.MathUtils.damp(
        group.current.position.y,
        anchor.y + Math.sin(t * 0.5) * 0.12,
        2.5,
        dt,
      );
    }
    if (core.current) {
      core.current.rotation.y += dt * 0.25;
      core.current.rotation.x += dt * 0.11;
    }
    rings.current?.children.forEach((c, i) => {
      c.rotation.y += dt * defs[i].speed;
      c.rotation.x += dt * defs[i].speed * 0.4;
    });
  });
  return (
    <group ref={group} position={[3.3, 0.1, 0]}>
      <mesh ref={core} material={gold}>
        <icosahedronGeometry args={[0.82, 0]} />
      </mesh>
      <group ref={rings}>
        {defs.map((d, i) => (
          <group key={i} rotation={d.tilt as V3}>
            <mesh material={gold}>
              <torusGeometry args={[d.r, i === 4 ? 0.012 : 0.022, 12, 160]} />
            </mesh>
            <mesh material={gold} position={[d.r, 0, 0]}>
              <sphereGeometry args={[0.07, 16, 16]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* ---------- 1–2 · Leitsatz & Über mich: Korridor aus Toren ---------- */

function Gates() {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(() => new THREE.RingGeometry(3.42, 3.5, 4, 1), []);
  const thin = useMemo(() => new THREE.RingGeometry(4.6, 4.63, 4, 1), []);
  const count = 30;
  const materials = useMemo(
    () =>
      Array.from({ length: count }, (_, i) =>
        new THREE.MeshBasicMaterial({
          color: i % 5 === 0 ? GOLD_LIGHT : GOLD,
          transparent: true,
          opacity: i % 5 === 0 ? 0.95 : 0.5,
          side: THREE.DoubleSide,
          fog: true,
        }),
      ),
    [],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    group.current?.children.forEach((c, i) => {
      c.rotation.z = Math.PI / 4 + i * 0.105 + Math.sin(t * 0.25 + i * 0.3) * 0.06;
    });
  });
  return (
    <group ref={group}>
      {materials.map((m, i) => (
        <group key={i} position={[0, 0, -14 - i * 3]}>
          <mesh geometry={geometry} material={m} />
          {i % 3 === 0 && <mesh geometry={thin} material={m} rotation={[0, 0, 0.4]} />}
        </group>
      ))}
    </group>
  );
}

/* ---------- 3 · Edelmetalle: Barren ---------- */

function Bars() {
  const group = useRef<THREE.Group>(null);
  const coins = useRef<THREE.Group>(null);
  const coinGold = useGoldMaterial(0.34);
  const gold = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#B08A3A',
        metalness: 1,
        roughness: 0.42,
        envMapIntensity: 0.45,
      }),
    [],
  );
  const silver = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#AEB3B8', metalness: 1, roughness: 0.36 }),
    [],
  );
  const platinum = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#8E949B', metalness: 1, roughness: 0.42 }),
    [],
  );
  const bar = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.5, 0);
    s.lineTo(0.5, 0);
    s.lineTo(0.36, 0.34);
    s.lineTo(-0.36, 0.34);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 2.1,
      bevelEnabled: true,
      bevelSize: 0.025,
      bevelThickness: 0.025,
      bevelSegments: 2,
    });
    g.translate(0, 0, -1.05);
    return g;
  }, []);
  const coin = useMemo(() => new THREE.CylinderGeometry(0.42, 0.42, 0.05, 48), []);
  const stack: { p: V3; m: THREE.Material }[] = [
    { p: [-1.1, 0, 0], m: gold },
    { p: [0, 0, 0], m: gold },
    { p: [1.1, 0, 0], m: gold },
    { p: [-0.55, 0.4, 0], m: gold },
    { p: [0.55, 0.4, 0], m: gold },
    { p: [0, 0.8, 0], m: gold },
    { p: [2.5, 0, 0.6], m: silver },
    { p: [2.85, 0.4, 0.4], m: silver },
    { p: [-2.6, 0, -0.5], m: platinum },
  ];
  useFrame(({ clock }, dt) => {
    if (group.current) {
      group.current.rotation.y += dt * 0.14;
      group.current.position.y = -0.9 + Math.sin(clock.elapsedTime * 0.6) * 0.08;
    }
    coins.current?.children.forEach((c, i) => {
      c.rotation.x += dt * (0.5 + i * 0.13);
      c.rotation.z += dt * 0.3;
      c.position.y = 1.5 + i * 0.55 + Math.sin(clock.elapsedTime * 0.8 + i) * 0.18;
    });
  });
  return (
    <group ref={group} position={[2.9, -0.9, -122]} rotation={[0.12, -0.5, 0]}>
      {stack.map((b, i) => (
        <mesh key={i} geometry={bar} material={b.m} position={b.p} />
      ))}
      <group ref={coins}>
        {[coinGold, silver, coinGold, platinum].map((m, i) => (
          <mesh
            key={i}
            geometry={coin}
            material={m}
            position={[Math.cos(i * 1.7) * 1.9, 1.5 + i * 0.55, Math.sin(i * 1.7) * 1.3]}
          />
        ))}
      </group>
    </group>
  );
}

/* ---------- 4 · Immobilien: Skyline ---------- */

function Skyline({ density }: { density: number }) {
  const group = useRef<THREE.Group>(null);
  const { box, edges, body, line, buildings } = useMemo(() => {
    const b = new THREE.BoxGeometry(1, 1, 1);
    b.translate(0, 0.5, 0);
    const rnd = mulberry32(21);
    const list: { p: V3; s: V3 }[] = [];
    const grid = 7;
    for (let x = 0; x < grid; x++) {
      for (let z = 0; z < grid; z++) {
        if (rnd() > density) continue;
        const cx = (x - grid / 2) * 1.55 + (rnd() - 0.5) * 0.3;
        const cz = (z - grid / 2) * 1.55 + (rnd() - 0.5) * 0.3;
        const dist = Math.hypot(cx, cz);
        const h = 0.8 + rnd() * 2.2 + Math.max(0, 4.2 - dist) * rnd() * 1.5;
        list.push({ p: [cx, 0, cz], s: [0.7 + rnd() * 0.45, h, 0.7 + rnd() * 0.45] });
      }
    }
    return {
      box: b,
      edges: new THREE.EdgesGeometry(b),
      body: new THREE.MeshStandardMaterial({ color: '#0c0c0c', metalness: 0.9, roughness: 0.3 }),
      line: new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.7 }),
      buildings: list,
    };
  }, [density]);
  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * 0.07;
  });
  return (
    <group ref={group} position={[-3.2, -3, -164]}>
      {buildings.map((b, i) => (
        <group key={i} position={b.p} scale={b.s}>
          <mesh geometry={box} material={body} />
          <lineSegments geometry={edges} material={line} />
        </group>
      ))}
      <gridHelper args={[26, 26, GOLD, '#2a2416']} position={[0, -0.01, 0]} />
    </group>
  );
}

/* ---------- 5 · Vermögensaufbau: Stufen ---------- */

function Steps() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const gold = useGoldMaterial(0.26);
  const count = 34;
  useEffect(() => {
    const m = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = i * 0.4;
      m.position.set(Math.cos(a) * 1.55, -2.6 + i * 0.165, Math.sin(a) * 1.55);
      m.rotation.set(0, -a, 0);
      m.updateMatrix();
      mesh.current?.setMatrixAt(i, m.matrix);
    }
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame(({ clock }, dt) => {
    if (group.current) {
      group.current.rotation.y += dt * 0.18;
      group.current.position.y = 0.2 + Math.sin(clock.elapsedTime * 0.5) * 0.1;
    }
    if (ringA.current) ringA.current.rotation.z += dt * 0.2;
    if (ringB.current) ringB.current.rotation.x += dt * 0.15;
  });
  return (
    <group ref={group} position={[3.0, 0.2, -202]}>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]} material={gold}>
        <boxGeometry args={[1.25, 0.07, 0.46]} />
      </instancedMesh>
      <mesh material={gold}>
        <cylinderGeometry args={[0.02, 0.02, 6.4, 8]} />
      </mesh>
      <mesh ref={ringA} material={gold} rotation={[1.2, 0, 0]}>
        <torusGeometry args={[3.1, 0.014, 8, 140]} />
      </mesh>
      <mesh ref={ringB} material={gold} rotation={[0.4, 0.6, 0]}>
        <torusGeometry args={[3.6, 0.01, 8, 140]} />
      </mesh>
      <mesh material={gold} position={[0, 3.25, 0]}>
        <octahedronGeometry args={[0.24, 0]} />
      </mesh>
    </group>
  );
}

/* ---------- 6 · Zusammenarbeit: Netzwerk ---------- */

function Network() {
  const group = useRef<THREE.Group>(null);
  const nodes = useRef<THREE.InstancedMesh>(null);
  const gold = useGoldMaterial(0.3);
  const { points, lines } = useMemo(() => {
    const rnd = mulberry32(99);
    const pts: THREE.Vector3[] = [];
    while (pts.length < 46) {
      const v = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1);
      if (v.length() > 1 || v.length() < 0.25) continue;
      pts.push(v.multiply(new THREE.Vector3(7.5, 4.2, 4.5)));
    }
    const seg: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (pts[i].distanceTo(pts[j]) < 2.9) seg.push(...pts[i].toArray(), ...pts[j].toArray());
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    return { points: pts, lines: g };
  }, []);
  useEffect(() => {
    const m = new THREE.Object3D();
    points.forEach((p, i) => {
      m.position.copy(p);
      m.scale.setScalar(i % 6 === 0 ? 2.2 : 1);
      m.updateMatrix();
      nodes.current?.setMatrixAt(i, m.matrix);
    });
    if (nodes.current) nodes.current.instanceMatrix.needsUpdate = true;
  }, [points]);
  useFrame(({ clock }, dt) => {
    if (!group.current) return;
    group.current.rotation.y += dt * 0.06;
    group.current.rotation.x = Math.sin(clock.elapsedTime * 0.2) * 0.12;
  });
  return (
    <group ref={group} position={[0, 0.4, -246]}>
      <instancedMesh ref={nodes} args={[undefined, undefined, points.length]} material={gold}>
        <sphereGeometry args={[0.07, 14, 14]} />
      </instancedMesh>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color={GOLD} transparent opacity={0.42} />
      </lineSegments>
    </group>
  );
}

/* ---------- 7 · Insights: schwebende Seiten ---------- */

function Pages() {
  const group = useRef<THREE.Group>(null);
  const { plane, edges, body, line, items } = useMemo(() => {
    const p = new THREE.PlaneGeometry(1.7, 2.3);
    const rnd = mulberry32(5);
    const list = Array.from({ length: 16 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      return {
        p: [side * (2.6 + rnd() * 4.2), (rnd() - 0.5) * 5.5, -270 - rnd() * 32] as V3,
        r: [(rnd() - 0.5) * 0.5, side * -0.5 + (rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.3] as V3,
        speed: 0.15 + rnd() * 0.3,
        phase: rnd() * 6,
      };
    });
    return {
      plane: p,
      edges: new THREE.EdgesGeometry(p),
      body: new THREE.MeshStandardMaterial({
        color: '#121212',
        metalness: 0.7,
        roughness: 0.35,
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide,
      }),
      line: new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.75 }),
      items: list,
    };
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    group.current?.children.forEach((c, i) => {
      const it = items[i];
      c.position.y = it.p[1] + Math.sin(t * it.speed + it.phase) * 0.35;
      c.rotation.y = it.r[1] + Math.sin(t * it.speed * 0.7 + it.phase) * 0.18;
    });
  });
  return (
    <group ref={group}>
      {items.map((it, i) => (
        <group key={i} position={it.p} rotation={it.r}>
          <mesh geometry={plane} material={body} />
          <lineSegments geometry={edges} material={line} />
        </group>
      ))}
    </group>
  );
}

/* ---------- 8 · Kontakt: Horizont ---------- */

function Horizon() {
  const gold = useGoldMaterial(0.2);
  const rings = useRef<THREE.Group>(null);
  const glow = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(229,204,145,0.9)');
    g.addColorStop(0.25, 'rgba(198,161,91,0.35)');
    g.addColorStop(1, 'rgba(198,161,91,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
  useFrame((_, dt) => {
    rings.current?.children.forEach((c, i) => {
      c.rotation.z += dt * (i % 2 ? -0.05 : 0.07);
      c.rotation.x += dt * 0.02 * (i + 1);
    });
  });
  return (
    <group position={[0, 0.5, -336]}>
      <sprite scale={[30, 30, 1]} position={[0, 0, -3]}>
        <spriteMaterial
          map={glow}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          opacity={0.55}
          fog={false}
        />
      </sprite>
      <group ref={rings}>
        {[4.4, 5.6, 7, 8.6].map((r, i) => (
          <mesh key={r} material={gold} rotation={[i * 0.18, i * 0.12, 0]}>
            <torusGeometry args={[r, 0.02 - i * 0.003, 10, 200]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ---------- Szene ---------- */

export default function Scene({ lowPower }: { lowPower: boolean }) {
  return (
    <Canvas
      dpr={[1, lowPower ? 1.5 : 1.75]}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
      camera={{ fov: 48, near: 0.1, far: 140, position: [0, 0.2, 11] }}
      onCreated={({ scene }) => {
        scene.background = new THREE.Color('#080808');
        scene.fog = new THREE.FogExp2('#080808', 0.024);
      }}
    >
      <Environment />
      <ambientLight intensity={0.22} />
      <directionalLight color="#fff1d6" intensity={0.9} position={[4, 6, 5]} />
      <CameraRig />
      <Dust count={lowPower ? 3200 : 7500} />
      <Station z={0} range={70}>
        <Armillary />
      </Station>
      <Station z={-58} range={95}>
        <Gates />
      </Station>
      <Station z={-122} range={60}>
        <Bars />
      </Station>
      <Station z={-164} range={65}>
        <Skyline density={lowPower ? 0.6 : 0.85} />
      </Station>
      <Station z={-202} range={60}>
        <Steps />
      </Station>
      <Station z={-246} range={65}>
        <Network />
      </Station>
      <Station z={-286} range={65}>
        <Pages />
      </Station>
      <Station z={-336} range={85}>
        <Horizon />
      </Station>
    </Canvas>
  );
}
