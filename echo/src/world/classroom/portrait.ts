import * as THREE from 'three';
import { Character } from '../../characters/Character';
import { CAST } from '../../characters/cast';
import { damp } from '../../core/math';
import type { BuildContext } from '../World';

export type VoiceId = 'alex' | 'sam' | 'riley';
const VOICES: readonly VoiceId[] = ['alex', 'sam', 'riley'];

/**
 * Friday's speakers, face to face: a live, full-colour head-and-shoulders view of whoever is speaking, shown in a
 * round window on the front display. Each speaker has a second copy standing in a small studio of their own, which
 * copies the expression, talking and gestures of their projection on the stage, so the two always match.
 */
export class VoicePortrait {
  /** The round window, placed by the caller on the display. */
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(24, 1, 0.1, 10);
  private readonly target: THREE.WebGLRenderTarget;
  private readonly people: Record<VoiceId, Character>;
  private who: VoiceId | null = null;
  /** The last one asked for, kept while their picture fades away. */
  private showing: VoiceId | null = null;
  private shown = 0;
  private readonly head = new THREE.Vector3();

  private constructor(people: Record<VoiceId, Character>, environment: THREE.Texture | null) {
    this.people = people;
    this.target = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, samples: 4 });
    // a quiet studio: the display's own navy behind, a warm key light, a cool rim from behind
    this.scene.background = new THREE.Color(0x1a2a52);
    this.scene.environment = environment;
    this.scene.environmentIntensity = 0.5;
    this.scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a3048, 1.3));
    const key = new THREE.DirectionalLight(0xfff1e0, 2.4);
    key.position.set(1.2, 1.8, 2.2);
    const rim = new THREE.DirectionalLight(0x8fb8ff, 1.8);
    rim.position.set(-1.4, 1.2, -1.6);
    this.scene.add(key, rim);
    for (const who of VOICES) {
      const p = people[who];
      p.place(0, 0, 0, 0).setPose('stand', { immediate: true });
      p.root.visible = false;
      this.scene.add(p.root);
    }
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false,
      uniforms: { tMap: { value: this.target.texture }, uShow: { value: 0 }, uTime: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform sampler2D tMap; uniform float uShow, uTime; varying vec2 vUv;
        void main() {
          float r = length(vUv - 0.5);
          float inside = 1.0 - smoothstep(0.455, 0.462, r);
          float ring = smoothstep(0.462, 0.468, r) * (1.0 - smoothstep(0.485, 0.492, r));
          // the picture arrives from the bottom up, like the projection on the stage
          float wipe = smoothstep(vUv.y - 0.04, vUv.y, uShow * 1.08);
          vec3 col = texture2D(tMap, vUv).rgb * 1.2;
          col *= 0.94 + 0.06 * sin(vUv.y * 420.0 - uTime * 5.0) * (1.0 - uShow * 0.6);
          vec3 edge = vec3(0.35, 0.63, 1.0) * 1.6;
          vec3 c = mix(col, edge, ring);
          float a = max(inside * wipe, ring) * uShow;
          gl_FragColor = vec4(c, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.renderOrder = 2;
    this.mesh.visible = false;
  }

  static async create(ctx: BuildContext, environment: THREE.Texture | null): Promise<VoicePortrait> {
    const people = {} as Record<VoiceId, Character>;
    for (const who of VOICES) people[who] = await Character.create(ctx, CAST[who], who, false);
    return new VoicePortrait(people, environment);
  }

  /** Who is speaking; null lets the picture fade away. */
  set(who: VoiceId | null): void {
    this.who = who;
    if (who) {
      // a new face starts its picture over, rather than cross-fading two faces in one window
      if (who !== this.showing) this.shown = 0;
      this.showing = who;
    }
  }

  /** `stage` is the projection of each voice in the room, whose expression the portrait follows. */
  update(dt: number, time: number, stage: Partial<Record<string, Character>>): void {
    this.shown = damp(this.shown, this.who ? 1 : 0, 4, dt);
    const u = this.mesh.material.uniforms;
    u.uShow!.value = this.shown;
    u.uTime!.value = time;
    this.mesh.visible = this.shown > 0.005 && this.showing !== null;
    for (const who of VOICES) this.people[who].root.visible = this.mesh.visible && who === this.showing;
    if (!this.mesh.visible || !this.showing) return;
    const person = this.people[this.showing];
    const source = stage[this.showing];
    if (source) person.mirror(source);
    person.update(dt, time);
    person.root.updateMatrixWorld(true);
    person.headWorld(this.head);
    // head and shoulders, with a little room above the hair
    this.camera.position.set(this.head.x, this.head.y, this.head.z + 1.5);
    this.camera.lookAt(this.head.x, this.head.y - 0.06, this.head.z);
    person.lookAtPoint(this.camera.position);
  }

  /** Draws the speaker into the window's picture; called before the room itself is drawn. */
  render(renderer: THREE.WebGLRenderer): void {
    if (!this.mesh.visible) return;
    const previous = renderer.getRenderTarget();
    renderer.setRenderTarget(this.target);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(previous);
  }
}
