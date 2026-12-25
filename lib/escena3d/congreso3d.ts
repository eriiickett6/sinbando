// Escena 3D del Congreso (three.js). La usan la guía interactiva, el pactómetro y los vídeos.
// No carga nada de fuera: la sala, las personas y el mapa son geometría hecha aquí con datos del repositorio.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import MAPA from "@/lib/data/mapa-provincias.json";

export type Voto = "si" | "no" | "abs";
export interface Grupo3D {
  siglas: string;
  escanos: number;
  color: string;
}
export type Vista = "mapa" | "sala" | "sala-cerca" | "tribuna" | "votacion" | "cenital" | "lateral";

export interface Estado3D {
  vista: Vista;
  /** Qué se ve: el mapa de provincias o el hemiciclo */
  escena: "mapa" | "hemiciclo";
  /** Voto de cada escaño (índice de izquierda a derecha). Sin valor: no ha votado */
  votos?: (i: number) => Voto | undefined;
  /** Si se da, solo estos escaños están ocupados */
  ocupado?: (i: number) => boolean;
  /** Atenúa los escaños que no cumplen */
  destaca?: (i: number) => boolean;
  /** Persona en la tribuna (candidato) */
  candidato?: boolean;
}

export const COLOR_VOTO: Record<Voto, string> = { si: "#3ddc97", no: "#ff6b3d", abs: "#c3ccd9" };

const VISTAS: Record<Vista, { pos: [number, number, number]; mira: [number, number, number] }> = {
  mapa: { pos: [0, 15, 13], mira: [0, 0, 0.6] },
  sala: { pos: [0, 12.5, 17], mira: [0, 0.6, -2.6] },
  "sala-cerca": { pos: [7.5, 5.2, 8.5], mira: [-0.6, 1.2, -3] },
  tribuna: { pos: [3.6, 2.6, 5.6], mira: [-0.4, 1.2, -1.6] },
  votacion: { pos: [-1.5, 9.5, 13], mira: [0, 1.2, -3] },
  cenital: { pos: [0, 20, 3.5], mira: [0, 0, -3.4] },
  lateral: { pos: [-13, 6.5, 6.5], mira: [0, 1, -3.4] },
};

// En vertical (móvil y vídeos 9:16) la cámara sube y se aleja para que la sala llene la pantalla
const VISTAS_V: typeof VISTAS = {
  mapa: { pos: [0, 32, 19], mira: [0, 0, 0.5] },
  sala: { pos: [0, 34, 19.5], mira: [0, 0, -5.2] },
  "sala-cerca": { pos: [7, 9.5, 10.5], mira: [0.4, 0.4, -3.2] },
  tribuna: { pos: [3.1, 3.3, 3.4], mira: [-0.25, 0.75, -1.1] },
  votacion: { pos: [-9, 27, 18], mira: [0, 0, -5.4] },
  cenital: { pos: [0, 41, 0], mira: [0, 0, -5.8] },
  lateral: { pos: [-19, 18, 6], mira: [1.8, 0, -4.6] },
};

interface Asiento {
  x: number;
  y: number;
  z: number;
  ang: number;
}

const FILAS = 11;
const R0 = 3.6;
const PASO = 0.62;
const ALTO = 0.23;

function colocar(total: number): Asiento[] {
  const radios = Array.from({ length: FILAS }, (_, i) => R0 + i * PASO);
  const suma = radios.reduce((a, b) => a + b, 0);
  const porFila = radios.map((r) => Math.round((total * r) / suma));
  porFila[FILAS - 1] += total - porFila.reduce((a, b) => a + b, 0);
  const s: Asiento[] = [];
  radios.forEach((r, f) => {
    const n = porFila[f];
    for (let k = 0; k < n; k++) {
      const ang = Math.PI - (k * Math.PI) / (n - 1);
      s.push({ x: r * Math.cos(ang), y: f * ALTO, z: -r * Math.sin(ang), ang });
    }
  });
  return s.sort((a, b) => b.ang - a.ang || a.y - b.y);
}

/** Figura de una persona sentada, muy simple: cuerpo y cabeza en una sola malla. */
function geometriaPersona() {
  const perfil = [
    [0, 0], [0.16, 0], [0.175, 0.08], [0.165, 0.2], [0.13, 0.3], [0.06, 0.345], [0, 0.35],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const cuerpo = new THREE.LatheGeometry(perfil, 14);
  const cabeza = new THREE.SphereGeometry(0.095, 14, 10);
  cabeza.translate(0, 0.44, 0);
  return mergeGeometries([cuerpo, cabeza])!;
}

/** Grada en forma de medio anillo con volumen. */
function grada(r0: number, r1: number, alto: number) {
  const f = new THREE.Shape();
  const m = 0.06;
  f.absarc(0, 0, r1, -m, Math.PI + m, false);
  f.absarc(0, 0, r0, Math.PI + m, -m, true);
  f.closePath();
  const g = new THREE.ExtrudeGeometry(f, { depth: alto, bevelEnabled: false, curveSegments: 72 });
  g.rotateX(-Math.PI / 2);
  return g;
}

function suave(actual: number, meta: number, dt: number, ritmo: number) {
  return meta + (actual - meta) * Math.exp(-dt * ritmo);
}

export function crearCongreso3D(
  lienzo: HTMLCanvasElement,
  grupos: Grupo3D[],
  opciones: { sombras?: boolean; pixelRatio?: number; conservar?: boolean } = {},
) {
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, preserveDrawingBuffer: !!opciones.conservar });
  renderer.setPixelRatio(opciones.pixelRatio ?? Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = opciones.sombras ?? true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const escena = new THREE.Scene();
  const FONDO = new THREE.Color("#0b111c");
  escena.background = FONDO;
  escena.fog = new THREE.Fog(FONDO, 19, 42);
  const camara = new THREE.PerspectiveCamera(42, 1, 0.1, 120);

  escena.add(new THREE.HemisphereLight("#dfe9ff", "#2a1712", 0.95));
  const foco = new THREE.SpotLight("#fff1d6", 520, 46, 0.72, 0.55, 1.7);
  foco.position.set(3.5, 17, 7);
  foco.target.position.set(0, 0, -3);
  foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048);
  foco.shadow.bias = -0.0006;
  foco.shadow.normalBias = 0.03;
  escena.add(foco, foco.target);
  const contra = new THREE.DirectionalLight("#7fa6ff", 0.7);
  contra.position.set(-9, 7, -12);
  escena.add(contra);

  // ---------- Sala ----------
  const sala = new THREE.Group();
  escena.add(sala);
  const madera = new THREE.MeshStandardMaterial({ color: "#5b3a24", roughness: 0.55 });
  const moqueta = new THREE.MeshStandardMaterial({ color: "#4a1518", roughness: 0.95 });
  const terciopelo = new THREE.MeshStandardMaterial({ color: "#7d1f24", roughness: 0.8 });
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ color: "#131b29", roughness: 0.9 }));
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.y = -0.21;
  suelo.receiveShadow = true;
  escena.add(suelo);
  const piso = new THREE.Mesh(new THREE.CircleGeometry(R0 - 0.28, 64), moqueta);
  piso.rotation.x = -Math.PI / 2;
  piso.position.y = -0.18;
  piso.receiveShadow = true;
  sala.add(piso);
  for (let f = 0; f < FILAS; f++) {
    const r = R0 + f * PASO;
    const alto = f * ALTO + 0.2;
    const m = new THREE.Mesh(grada(r - 0.29, r + 0.33, alto), moqueta);
    m.position.y = -0.2;
    m.receiveShadow = true;
    m.castShadow = f === FILAS - 1;
    sala.add(m);
    // Pupitre corrido delante de cada fila
    const mesa = new THREE.Mesh(grada(r - 0.31, r - 0.24, 0.19), madera);
    mesa.position.y = f * ALTO;
    mesa.castShadow = true;
    mesa.receiveShadow = true;
    sala.add(mesa);
  }
  // Tribuna de oradores y mesa de la Presidencia, de frente al hemiciclo
  const mesaPresidencia = new THREE.Mesh(new RoundedBoxGeometry(4.6, 0.95, 0.7, 3, 0.06), madera);
  mesaPresidencia.position.set(0, 0.45, 2.1);
  const tarima = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.32, 2.3, 3, 0.05), terciopelo);
  tarima.position.set(0, -0.05, 1.9);
  const atril = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.72, 0.42, 3, 0.05), madera);
  atril.position.set(0, 0.2, -0.45);
  for (const m of [mesaPresidencia, tarima, atril]) {
    m.castShadow = true;
    m.receiveShadow = true;
    sala.add(m);
  }

  // ---------- Diputados ----------
  const total = grupos.reduce((s, g) => s + g.escanos, 0);
  const asientos = colocar(total);
  const duenio: number[] = [];
  grupos.forEach((g, k) => {
    for (let i = 0; i < g.escanos; i++) duenio.push(k);
  });
  const persona = geometriaPersona();
  const gente = new THREE.InstancedMesh(persona, new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.02 }), total);
  const sillas = new THREE.InstancedMesh(new RoundedBoxGeometry(0.36, 0.34, 0.09, 2, 0.03), terciopelo, total);
  const luces = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 14, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), total);
  for (const m of [gente, sillas]) {
    m.castShadow = true;
    m.receiveShadow = true;
  }
  for (const m of [gente, sillas, luces]) {
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    sala.add(m);
  }
  const colorGrupo = grupos.map((g) => new THREE.Color(g.color));
  const GRIS = new THREE.Color("#2b3547");
  const cVoto = { si: new THREE.Color(COLOR_VOTO.si), no: new THREE.Color(COLOR_VOTO.no), abs: new THREE.Color(COLOR_VOTO.abs) };

  const mat = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const eje = new THREE.Vector3(0, 1, 0);
  const v = new THREE.Vector3();
  const e3 = new THREE.Vector3();
  const col = new THREE.Color();

  asientos.forEach((a, i) => {
    const r = Math.hypot(a.x, a.z);
    const k = (r + 0.21) / r;
    q.setFromAxisAngle(eje, Math.atan2(a.x, a.z));
    sillas.setMatrixAt(i, mat.compose(v.set(a.x * k, a.y + 0.2, a.z * k), q, e3.set(1, 1, 1)));
    luces.setColorAt(i, GRIS);
    gente.setColorAt(i, colorGrupo[duenio[i]]);
  });

  // Candidato: figura blanca en la tribuna
  const candidato = new THREE.Mesh(persona, new THREE.MeshStandardMaterial({ color: "#f5f1e8", roughness: 0.4 }));
  candidato.castShadow = true;
  sala.add(candidato);
  const halo = new THREE.PointLight("#ffe2a8", 0, 5, 1.8);
  halo.position.set(0, 2.1, -0.3);
  sala.add(halo);

  // ---------- Mapa ----------
  const mapa = new THREE.Group();
  escena.add(mapa);
  const provincias: { m: THREE.Mesh; orden: number; h: number }[] = [];
  const matA = new THREE.MeshStandardMaterial({ color: "#d9c7a0", roughness: 0.7 });
  const matB = new THREE.MeshStandardMaterial({ color: "#c2ad82", roughness: 0.7 });
  const lado = new THREE.MeshStandardMaterial({ color: "#7d6a47", roughness: 0.85 });
  const linea = new THREE.LineBasicMaterial({ color: "#4d3f26" });
  const datos = MAPA as { id: string; p: number[][][] }[];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const d of datos) for (const r of d.p) for (const [x, y] of r) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const esc = 15.5 / (x1 - x0);
  datos.forEach((d, i) => {
    const formas = d.p.map((anillo) => new THREE.Shape(anillo.map(([x, y]) => new THREE.Vector2((x - (x0 + x1) / 2) * esc, -(y - (y0 + y1) / 2) * esc))));
    const g = new THREE.ExtrudeGeometry(formas, { depth: 0.5, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, [i % 2 ? matA : matB, lado]);
    m.castShadow = true;
    m.receiveShadow = true;
    mapa.add(m);
    // Frontera de la provincia, dibujada en la cara de arriba
    for (const f of formas) {
      const borde = new THREE.BufferGeometry().setFromPoints(f.getPoints().map((p) => new THREE.Vector3(p.x, 0.508, -p.y)));
      m.add(new THREE.LineLoop(borde, linea));
    }
    const cx = d.p[0].reduce((s, c) => s + c[0], 0) / d.p[0].length;
    provincias.push({ m, orden: (cx - x0) / (x1 - x0), h: 0 });
  });

  // ---------- Estado y animación ----------
  let estado: Estado3D = { vista: "sala", escena: "hemiciclo" };
  let desde = 0;
  let reloj = 0;
  const presencia = new Float32Array(total);
  const altura = new Float32Array(total);
  const brillo = new Float32Array(total);
  const tinte = new Float32Array(total).fill(1);
  let presenciaCand = 0;
  let mezcla = 0; // 0 mapa, 1 hemiciclo
  let giro = 0;
  let girar = false;
  const pos = new THREE.Vector3(...VISTAS.sala.pos);
  const mira = new THREE.Vector3(...VISTAS.sala.mira);
  let vistas = VISTAS;

  function poner(nuevo: Estado3D, alInstante = false) {
    estado = nuevo;
    desde = reloj;
    if (alInstante) {
      mezcla = nuevo.escena === "hemiciclo" ? 1 : 0;
      pos.set(...vistas[nuevo.vista].pos);
      mira.set(...vistas[nuevo.vista].mira);
      if (nuevo.escena === "hemiciclo") presencia.fill(1);
      provincias.forEach((p) => (p.h = nuevo.escena === "mapa" ? 1 : 0));
    }
  }

  function avanzar(dt: number) {
    reloj += dt;
    const t = reloj - desde;
    const hemi = estado.escena === "hemiciclo";
    mezcla = suave(mezcla, hemi ? 1 : 0, dt, 3.2);
    if (girar) giro += dt * 0.05;

    const vista = vistas[estado.vista];
    const k = 1 - Math.exp(-dt * 1.9);
    pos.lerp(v.set(...vista.pos), k);
    mira.lerp(v.set(...vista.mira), k);

    for (let i = 0; i < total; i++) {
      const a = asientos[i];
      const orden = i / total;
      const hay = hemi && (estado.ocupado ? estado.ocupado(i) : true) && (presencia[i] > 0.5 || t > orden * 1.1);
      presencia[i] = suave(presencia[i], hay ? 1 : 0, dt, 5.5);
      const voto = hay ? estado.votos?.(i) : undefined;
      const yaVota = !!voto && (brillo[i] > 0.5 || t > 0.35 + orden * 1.3);
      altura[i] = suave(altura[i], yaVota && voto === "si" ? 0.34 : 0, dt, 6);
      brillo[i] = suave(brillo[i], yaVota ? 1 : 0, dt, 7);
      tinte[i] = suave(tinte[i], estado.destaca && !estado.destaca(i) ? 0 : 1, dt, 5);
      const p = presencia[i];
      const caida = (1 - p) * 3.2;
      q.setFromAxisAngle(eje, Math.atan2(a.x, a.z));
      const s = p < 0.02 ? 0.0001 : Math.min(1, p * 1.25);
      gente.setMatrixAt(i, mat.compose(v.set(a.x, a.y + 0.06 + altura[i] + caida, a.z), q, e3.set(s, s, s)));
      gente.setColorAt(i, col.copy(GRIS).lerp(colorGrupo[duenio[i]], 0.18 + 0.82 * tinte[i]));
      const b = brillo[i] < 0.03 ? 0.0001 : brillo[i];
      luces.setMatrixAt(i, mat.compose(v.set(a.x, a.y + 0.78 + altura[i], a.z), q, e3.set(b, b, b)));
      if (voto) luces.setColorAt(i, cVoto[voto]);
    }
    gente.instanceMatrix.needsUpdate = true;
    luces.instanceMatrix.needsUpdate = true;
    if (gente.instanceColor) gente.instanceColor.needsUpdate = true;
    if (luces.instanceColor) luces.instanceColor.needsUpdate = true;

    presenciaCand = suave(presenciaCand, estado.candidato && hemi ? 1 : 0, dt, 4);
    const sc = Math.max(0.0001, presenciaCand * 2.2);
    candidato.scale.set(sc, sc, sc);
    candidato.position.set(0, 0.1, 0.2);
    halo.intensity = presenciaCand * 14;

    for (const p of provincias) {
      p.h = suave(p.h, !hemi && t > p.orden * 1.2 ? 1 : 0, dt, 4.5);
      const ola = 0.18 * Math.sin(reloj * 1.5 - p.orden * 6);
      p.m.scale.y = Math.max(0.0001, p.h * (1 + ola));
    }
    sala.position.y = -(1 - mezcla) * 6;
    sala.visible = mezcla > 0.02;
    mapa.position.y = -0.2 - mezcla * 3;
    mapa.visible = mezcla < 0.98;
  }

  function dibujar() {
    camara.position.copy(mira).add(v.copy(pos).sub(mira).applyAxisAngle(eje, girar ? Math.sin(giro * 2) * 0.22 : 0));
    camara.lookAt(mira);
    renderer.render(escena, camara);
  }

  function medir(ancho: number, alto: number) {
    renderer.setSize(ancho, alto, false);
    const aspecto = ancho / alto;
    camara.aspect = aspecto;
    vistas = aspecto < 0.85 ? VISTAS_V : VISTAS;
    camara.fov = aspecto >= 0.85 && aspecto < 1.35 ? 52 : 42;
    const lejos = aspecto < 0.85;
    (escena.fog as THREE.Fog).near = lejos ? 40 : 19;
    (escena.fog as THREE.Fog).far = lejos ? 80 : 42;
    camara.updateProjectionMatrix();
  }

  /** Escaño que hay bajo un punto del lienzo (coordenadas -1..1). Devuelve el índice del grupo o null. */
  const rayo = new THREE.Raycaster();
  function grupoEn(x: number, y: number): number | null {
    rayo.setFromCamera(new THREE.Vector2(x, y), camara);
    gente.computeBoundingSphere();
    const dado = rayo.intersectObject(gente)[0];
    return dado?.instanceId === undefined ? null : duenio[dado.instanceId];
  }

  return {
    total,
    grupoDe: (i: number) => duenio[i],
    poner,
    avanzar,
    dibujar,
    medir,
    grupoEn,
    girar: (si: boolean) => {
      girar = si;
    },
    destruir() {
      escena.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose();
        }
      });
      renderer.dispose();
    },
  };
}

export type Congreso3D = ReturnType<typeof crearCongreso3D>;
