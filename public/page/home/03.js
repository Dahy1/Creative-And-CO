      import * as THREE from "https://unpkg.com/three@0.161.0/build/three.module.js";
      import { EffectComposer } from "https://unpkg.com/three@0.161.0/examples/jsm/postprocessing/EffectComposer.js";
      import { RenderPass } from "https://unpkg.com/three@0.161.0/examples/jsm/postprocessing/RenderPass.js";
      import { UnrealBloomPass } from "https://unpkg.com/three@0.161.0/examples/jsm/postprocessing/UnrealBloomPass.js";
      import { OutputPass } from "https://unpkg.com/three@0.161.0/examples/jsm/postprocessing/OutputPass.js";

      /* ============================================================
       *  TWEAKABLE CONSTANTS
       * ========================================================== */
      const PARTICLE_COUNT = 18000;   // total sparks
      const FLOW_SPEED     = 0.02;     // loops along path per second (calm)
      const BLOOM_STRENGTH = 0.8;      // glow intensity (toned down)

      // colour stops along each particle — pure, saturated #F07822 throughout
      const COLOR_CORE  = "#F07822";   // no cream highlight -> stays saturated
      const COLOR_MID   = "#F07822";   // dominant brand orange
      const COLOR_OUTER = "#F07822";   // same across the whole stream

      // secondary look/feel knobs
      const CORE_WIDTH    = 0.03;      // brightness falloff width (design units)
      const CORE_SIGMA    = 0.013;     // tight spread along spline core
      const STRAY_SIGMA   = 0.06;      // wider spread for drifting embers
      const STRAY_RATIO   = 0.16;      // fraction of particles that scatter wide
      const NOISE_SCALE   = 3.5;       // turbulence frequency
      const NOISE_SPEED   = 0.15;      // turbulence drift speed
      const NOISE_AMP     = 0.013;     // turbulence displacement (design units)
      const BLOOM_RADIUS  = 0.55;
      const BLOOM_THRESH  = 0.1;       // bloom only the hottest -> keeps hue saturated
      const SAMPLES       = 256;       // baked points per spline path

      /* ============================================================
       *  COMPOSITION
       *  SHAPE B (live hero): one tilted infinity / figure-eight,
       *  oversized so both lobes are cropped by the screen edges.
       *  SHAPE A (preloader brand mark): a small, upright, centered ∞.
       *  Both use the SAME parametrisation, so texel i of A morphs to
       *  texel i of B — the self-crossing tracks between the two shapes.
       *  Design space x:[0..1] right, y:[0..1] up. Curves are CLOSED so
       *  the ember flow loops seamlessly for any duration.
       * ========================================================== */
      const INF_CENTER   = [0.57, 0.36]; // hero self-crossing (x right, y up)
      const INF_SCALE    = [0.66, 0.60]; // half-width / half-height
      const INF_TILT_DEG = 34;           // diagonal tilt, bottom-left -> top-right
      const INF_CTRL_PTS = 96;           // control points along the curve

      /* ---- PRELOADER tweakables ---- */
      const IGNITE_DURATION  = 0.4;  // s — white-hot bloom flash at the center
      const DRAW_DURATION    = 1.2;  // s — comet traces the full ∞
      const MIN_DISPLAY_TIME = 1.5;  // s — never flicker on fast loads
      const RELEASE_DURATION = 1.8;  // s — A -> B unspool (smooth ease-in-out)
      const SETTLE_DURATION  = 0.4;  // s — relax to resting hero values
      // SHAPE A — brand mark shown while loading (∞ loop size / position)
      const LOADER_CENTER   = [0.5, 0.5]; // centered on screen
      const LOADER_SCALE    = [0.22, 0.20];
      const LOADER_TILT_DEG = 0;          // upright

      // figure-eight (Gerono lemniscate) -> closed Catmull-Rom curve
      function buildInfinityCurve(center, scale, tiltDeg) {
        const [cx, cy] = center;
        const [sx, sy] = scale;
        const th = (tiltDeg * Math.PI) / 180;
        const c = Math.cos(th), s = Math.sin(th);
        const pts = [];
        for (let i = 0; i < INF_CTRL_PTS; i++) {
          const t = (i / INF_CTRL_PTS) * Math.PI * 2;
          const bx = Math.cos(t);
          const by = Math.sin(2 * t) * 0.5;
          const X = bx * sx, Y = by * sy;
          pts.push(
            new THREE.Vector3(cx + X * c - Y * s, cy + X * s + Y * c, 0)
          );
        }
        return new THREE.CatmullRomCurve3(pts, true, "centripetal");
      }

      const curveB = buildInfinityCurve(INF_CENTER, INF_SCALE, INF_TILT_DEG);
      const curveA = buildInfinityCurve(LOADER_CENTER, LOADER_SCALE, LOADER_TILT_DEG);
      const PATH_COUNT = 1;

      const stage = document.getElementById("stage");
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      /* ---------- renderer / canvas ---------- */
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pixelRatio);
      renderer.setClearColor(0x000000, 0); // transparent — section bg shows through

      const canvas = renderer.domElement;
      Object.assign(canvas.style, {
        position: "absolute",
        inset: "0",
        width: "100%",
        height: "100%",
        zIndex: "0",
        pointerEvents: "none",
        display: "block",
      });
      // mount as the FIRST child of the hero container, behind all content.
      // The void module relocates this canvas into the fixed #cc-field when
      // the live (non-flat) experience boots — the class is its handle.
      canvas.classList.add("cc-hero-layer");
      stage.insertBefore(canvas, stage.firstChild);

      /* ---------- scene / camera (design space 0..1) ---------- */
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10);
      camera.position.z = 1;

      /* ---------- bake each shape into a float texture ----------
       *  texel = (pos.x, pos.y, normal.x, normal.y). A and B share the
       *  exact sampling so the shader can mix them by uMorph.            */
      function bakeCurve(curve) {
        const data = new Float32Array(SAMPLES * 4);
        for (let i = 0; i < SAMPLES; i++) {
          const u = i / SAMPLES; // closed loop: texel SAMPLES wraps back to 0
          const pt = curve.getPointAt(u);
          const tan = curve.getTangentAt(u);
          data[i * 4 + 0] = pt.x;
          data[i * 4 + 1] = pt.y;
          data[i * 4 + 2] = -tan.y; // perpendicular (normal) x
          data[i * 4 + 3] = tan.x;  // perpendicular (normal) y
        }
        const tex = new THREE.DataTexture(
          data, SAMPLES, 1, THREE.RGBAFormat, THREE.FloatType
        );
        tex.minFilter = THREE.NearestFilter;
        tex.magFilter = THREE.NearestFilter;
        tex.needsUpdate = true;
        return tex;
      }
      const pathTexA = bakeCurve(curveA); // SHAPE A — loader brand ∞
      const pathTexB = bakeCurve(curveB); // SHAPE B — live hero arcs

      /* ---------- particle attributes ---------- */
      const positions = new Float32Array(PARTICLE_COUNT * 3); // unused, required
      const aPath   = new Float32Array(PARTICLE_COUNT);
      const aT0     = new Float32Array(PARTICLE_COUNT);
      const aOffset = new Float32Array(PARTICLE_COUNT);
      const aSize   = new Float32Array(PARTICLE_COUNT);
      const aSeed   = new Float32Array(PARTICLE_COUNT);
      const aSphere = new Float32Array(PARTICLE_COUNT * 3); // orb target (unit sphere)

      const gauss = () => {
        let u = 0, v = 0;
        while (u === 0) u = Math.random();
        while (v === 0) v = Math.random();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      };

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        aPath[i] = 0; // single shared path (both shapes live in row 0)
        aT0[i] = Math.random();
        const sigma = Math.random() < STRAY_RATIO ? STRAY_SIGMA : CORE_SIGMA;
        aOffset[i] = gauss() * sigma;
        aSize[i] = 1.4 + Math.random() * Math.random() * 3.4; // mostly small
        aSeed[i] = Math.random() * 100.0;
        // even point on a unit sphere (fibonacci) — the orb morph target
        const sy = 1 - (i / (PARTICLE_COUNT - 1)) * 2;
        const sr = Math.sqrt(Math.max(0, 1 - sy * sy));
        const sth = Math.PI * (3 - Math.sqrt(5)) * i;
        aSphere[i * 3 + 0] = Math.cos(sth) * sr;
        aSphere[i * 3 + 1] = sy;
        aSphere[i * 3 + 2] = Math.sin(sth) * sr;
      }

      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geom.setAttribute("aPath",   new THREE.BufferAttribute(aPath, 1));
      geom.setAttribute("aT0",     new THREE.BufferAttribute(aT0, 1));
      geom.setAttribute("aOffset", new THREE.BufferAttribute(aOffset, 1));
      geom.setAttribute("aSize",   new THREE.BufferAttribute(aSize, 1));
      geom.setAttribute("aSeed",   new THREE.BufferAttribute(aSeed, 1));
      geom.setAttribute("aSphere", new THREE.BufferAttribute(aSphere, 3));

      /* ---------- shaders ---------- */
      const SNOISE = `
        vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
        vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
        vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
        vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
        float snoise(vec3 v){
          const vec2 C=vec2(1.0/6.0,1.0/3.0);
          const vec4 D=vec4(0.0,0.5,1.0,2.0);
          vec3 i=floor(v+dot(v,C.yyy));
          vec3 x0=v-i+dot(i,C.xxx);
          vec3 g=step(x0.yzx,x0.xyz);
          vec3 l=1.0-g;
          vec3 i1=min(g.xyz,l.zxy);
          vec3 i2=max(g.xyz,l.zxy);
          vec3 x1=x0-i1+C.xxx;
          vec3 x2=x0-i2+C.yyy;
          vec3 x3=x0-D.yyy;
          i=mod289(i);
          vec4 p=permute(permute(permute(
                 i.z+vec4(0.0,i1.z,i2.z,1.0))
               + i.y+vec4(0.0,i1.y,i2.y,1.0))
               + i.x+vec4(0.0,i1.x,i2.x,1.0));
          float n_=0.142857142857;
          vec3 ns=n_*D.wyz-D.xzx;
          vec4 j=p-49.0*floor(p*ns.z*ns.z);
          vec4 x_=floor(j*ns.z);
          vec4 y_=floor(j-7.0*x_);
          vec4 x=x_*ns.x+ns.yyyy;
          vec4 y=y_*ns.x+ns.yyyy;
          vec4 h=1.0-abs(x)-abs(y);
          vec4 b0=vec4(x.xy,y.xy);
          vec4 b1=vec4(x.zw,y.zw);
          vec4 s0=floor(b0)*2.0+1.0;
          vec4 s1=floor(b1)*2.0+1.0;
          vec4 sh=-step(h,vec4(0.0));
          vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
          vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
          vec3 p0=vec3(a0.xy,h.x);
          vec3 p1=vec3(a0.zw,h.y);
          vec3 p2=vec3(a1.xy,h.z);
          vec3 p3=vec3(a1.zw,h.w);
          vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
          p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
          vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
          m=m*m;
          return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
        }`;

      const vertexShader = `
        attribute float aPath;
        attribute float aT0;
        attribute float aOffset;
        attribute float aSize;
        attribute float aSeed;
        attribute vec3 aSphere;

        uniform float uOrb;
        uniform vec2 uOrbCenter;
        uniform float uOrbRadius;
        uniform float uOrbAspect;
        uniform vec2 uOrbMouse;
        uniform float uOrbMouseStrength;
        uniform float uShatter;
        uniform vec2 uShatterSpread;
        uniform float uDrain;
        uniform vec2 uDrainCenter;
        uniform float uTime;
        uniform float uFlowPhase;      // accumulated flow position (jump-free)
        uniform float uPixelRatio;
        uniform float uCoreWidth;
        uniform float uNoiseScale;
        uniform float uNoiseSpeed;
        uniform float uNoiseAmp;
        uniform float uSamples;
        uniform float uPathCount;
        uniform sampler2D uPathTexA;   // SHAPE A — loader brand ∞
        uniform sampler2D uPathTexB;   // SHAPE B — live hero arcs
        uniform float uMorph;          // 0 = A, 1 = B
        uniform float uDraw;           // 0..1 reveal head (1 = fully drawn / live)
        uniform float uComet;          // comet-head brightness (0 in live)
        uniform float uPreBright;      // overall preloader brightness (1 in live)
        uniform vec3 uColorCore;
        uniform vec3 uColorMid;
        uniform vec3 uColorOuter;
        uniform vec2 uMouse;           // pointer in design space (0..1)
        uniform vec2 uMouseVel;        // eased pointer velocity (momentum)
        uniform float uMouseStrength;  // 0 = none, eased on hover

        varying vec3 vColor;
        varying float vAlpha;

        ${SNOISE}

        vec4 samplePath(sampler2D tex, float t, float path){
          float fx = t * uSamples;          // closed loop across uSamples texels
          float i0 = floor(fx);
          float fr = fx - i0;
          float a = mod(i0, uSamples);
          float b = mod(i0 + 1.0, uSamples);
          float vv = (path + 0.5) / uPathCount;
          vec4 s0 = texture2D(tex, vec2((a + 0.5) / uSamples, vv));
          vec4 s1 = texture2D(tex, vec2((b + 0.5) / uSamples, vv));
          return mix(s0, s1, fr);
        }

        void main(){
          float t = fract(aT0 + uFlowPhase);

          // morph SHAPE A -> SHAPE B (shared parametrisation = clean unspool)
          vec4 sA = samplePath(uPathTexA, t, aPath);
          vec4 sB = samplePath(uPathTexB, t, aPath);
          vec4 s = mix(sA, sB, uMorph);
          vec2 pos = s.xy;
          vec2 nrm = normalize(s.zw + 1e-6);
          pos += nrm * aOffset;

          // organic turbulence drift
          float n1 = snoise(vec3(pos * uNoiseScale, uTime * uNoiseSpeed + aSeed));
          float n2 = snoise(vec3(pos * uNoiseScale + 31.4, uTime * uNoiseSpeed + aSeed));
          pos += vec2(n1, n2) * uNoiseAmp;

          // momentum wake — particles drift along the pointer's motion and
          // ease back; no displacement when it's still, so there's no void.
          vec2 toM = pos - uMouse;
          float md = length(toM);
          float fall = exp(-(md * md) / (0.18 * 0.18)) * uMouseStrength;
          pos += uMouseVel * fall * 0.05;                       // drag with motion
          vec2 tang = vec2(-toM.y, toM.x) / (md + 1e-4);
          pos += tang * fall * length(uMouseVel) * 0.018;       // soft curl/swirl

          // brightness: tight & hot along the core, faint & sparse outward
          float b = exp(-pow(aOffset / uCoreWidth, 2.0));
          vec3 col = mix(uColorOuter, uColorMid, smoothstep(0.0, 0.55, b));
          col = mix(col, uColorCore, smoothstep(0.7, 1.0, b)); // tint only hottest cores

          // ---- preloader draw / comet (drawT 0 == center crossing) ----
          float drawT = fract(aT0 - 0.25);
          float revealed = uDraw >= 1.0 ? 1.0 : step(drawT, uDraw);
          float head = max(uDraw - drawT, 0.0);
          float comet = uComet * exp(-(head * head) / (0.045 * 0.045));
          col = mix(col, uColorCore, clamp(comet, 0.0, 1.0)); // whiten the head
          vColor = col;

          float shim = 0.72 + 0.28 * snoise(vec3(pos * 2.0, uTime * 0.6 + aSeed));
          vAlpha = (b * shim * uPreBright + comet * b) * revealed;

          // ---- morph the ∞ into a tumbling, wavy orb as you scroll in ----
          float sizeMul = 0.6 + 0.6 * b;
          if (uOrb > 0.0001) {
            // slow tumble of the unit sphere
            float ry = uTime * 0.22;
            float cy = cos(ry), syr = sin(ry);
            vec3 sp = vec3(aSphere.x * cy + aSphere.z * syr, aSphere.y,
                          -aSphere.x * syr + aSphere.z * cy);
            float rx = 0.42;
            float cx2 = cos(rx), sx2 = sin(rx);
            sp = vec3(sp.x, sp.y * cx2 - sp.z * sx2, sp.y * sx2 + sp.z * cx2);
            float front = 0.5 + 0.5 * sp.z; // 0 = back, 1 = facing the viewer

            // surface waves
            float wv = snoise(sp * 1.6 + vec3(0.0, 0.0, uTime * 0.3)) * 0.6
                     + snoise(sp * 3.4 + vec3(uTime * 0.2, 0.0, 0.0)) * 0.3
                     + sin(sp.y * 7.0 + uTime * 1.1 + aSeed) * 0.12;

            // ---- local cursor interaction: the surface bulges + brightens
            // under the pointer (front hemisphere only) ----
            vec2 nC = vec2((uOrbMouse.x - uOrbCenter.x) * uOrbAspect / uOrbRadius,
                           (uOrbMouse.y - uOrbCenter.y) / uOrbRadius);
            float dC = length(sp.xy - nC);
            float touch = exp(-(dC * dC) / (0.20 * 0.20)) * uOrbMouseStrength * front;

            float rr = uOrbRadius * (1.0 + wv * 0.18) * (1.0 + touch * 0.30);
            vec3 sp3 = sp * rr;
            // compress x by the design-unit aspect so the orb is round on screen
            vec2 orbPos = uOrbCenter + vec2(sp3.x / uOrbAspect, sp3.y);

            float ease = uOrb * uOrb * (3.0 - 2.0 * uOrb);
            pos = mix(pos, orbPos, ease);

            // orb shading: crests hot, front hemisphere brighter, hotspot at cursor
            float hot = clamp(smoothstep(-0.5, 0.85, wv) + touch * 0.8, 0.0, 1.0);
            vec3 ocol = mix(uColorOuter, uColorMid, smoothstep(0.0, 0.5, hot));
            ocol = mix(ocol, vec3(1.0, 0.86, 0.55), smoothstep(0.72, 1.0, hot) * 0.7);
            ocol = mix(ocol, vec3(1.0, 0.95, 0.78), touch * 0.5);
            float oAlpha = (0.4 + 0.6 * hot) * (0.45 + 0.55 * front);
            vColor = mix(vColor, ocol, ease);
            vAlpha = mix(vAlpha, oAlpha * max(uPreBright, 1.0), ease);
            sizeMul = mix(sizeMul, (0.5 + 0.9 * front) * (1.0 + touch * 0.6), ease);

            // ---- shatter: fling the particles across the screen when the
            // projects section scrolls in, then settle them faint behind the
            // frosted-glass panel ----
            if (uShatter > 0.0001) {
              float h1 = fract(sin(aSeed * 12.9898) * 43758.5453);
              float h2 = fract(sin(aSeed * 78.2330) * 43758.5453);
              vec2 rnd = vec2(h1, h2) * 2.0 - 1.0;
              vec2 shatterPos = uOrbCenter + rnd * uShatterSpread;
              float se = uShatter * uShatter * (3.0 - 2.0 * uShatter);
              pos = mix(pos, shatterPos, se);
              vAlpha *= (1.0 - se * 0.82);
            }

            // ---- drain: as the next section's corridor scrolls in, the
            // scattered particles fade IN PLACE (no collapse to a point) so
            // they crossfade seamlessly into the corridor's own scatter cloud,
            // which then rearranges into the grid ----
            if (uDrain > 0.0001) {
              float de = uDrain * uDrain * (3.0 - 2.0 * uDrain);
              vAlpha *= (1.0 - de);
            }
          }

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 0.0, 1.0);
          gl_PointSize = aSize * uPixelRatio * sizeMul * (1.0 + comet * 0.8);
        }`;

      const fragmentShader = `
        varying vec3 vColor;
        varying float vAlpha;
        void main(){
          vec2 c = gl_PointCoord - 0.5;
          float d = dot(c, c);
          float a = exp(-d * 9.0) * vAlpha; // soft, round, blurred spark
          if (a < 0.003) discard;
          gl_FragColor = vec4(vColor, a);   // additive: rgb scaled by a
        }`;

      const material = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uFlowPhase: { value: 0 },
          uPixelRatio: { value: pixelRatio },
          uCoreWidth: { value: CORE_WIDTH },
          uNoiseScale: { value: NOISE_SCALE },
          uNoiseSpeed: { value: NOISE_SPEED },
          uNoiseAmp: { value: NOISE_AMP },
          uSamples: { value: SAMPLES },
          uPathCount: { value: PATH_COUNT },
          uPathTexA: { value: pathTexA },
          uPathTexB: { value: pathTexB },
          uMorph: { value: 0 },      // start as SHAPE A (loader ∞)
          uDraw: { value: 0 },       // nothing drawn yet
          uComet: { value: 0 },
          uPreBright: { value: 0.15 },
          uMouse: { value: new THREE.Vector2(-1, -1) }, // offscreen until hover
          uMouseVel: { value: new THREE.Vector2(0, 0) },
          uMouseStrength: { value: 0 },
          uColorCore: { value: new THREE.Color(COLOR_CORE) },
          uColorMid: { value: new THREE.Color(COLOR_MID) },
          uColorOuter: { value: new THREE.Color(COLOR_OUTER) },
          // ---- orb morph (∞ -> wavy sphere) driven by scroll into #services ----
          uOrb: { value: 0 },                              // 0 = ∞, 1 = orb
          uOrbCenter: { value: new THREE.Vector2(0.5, 0.5) }, // design-space center
          uOrbRadius: { value: 0.27 },                     // design-y units
          uOrbAspect: { value: 1.6 },                      // px-per-x / px-per-y (round the orb)
          uOrbMouse: { value: new THREE.Vector2(0.5, 0.5) }, // cursor in design space
          uOrbMouseStrength: { value: 0 },                 // eased: 1 when over the orb
          uShatter: { value: 0 },                          // 0 = orb, 1 = shattered
          uShatterSpread: { value: new THREE.Vector2(0.6, 0.6) }, // design-units spread
          uDrain: { value: 0 },                            // 0..1: recede into corridor
          uDrainCenter: { value: new THREE.Vector2(0.5, 0.5) }, // corridor vanishing point
        },
        vertexShader,
        fragmentShader,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const points = new THREE.Points(geom, material);
      points.frustumCulled = false;
      scene.add(points);

      /* ---------- post-processing (bloom) ---------- */
      const composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      const bloom = new UnrealBloomPass(
        new THREE.Vector2(1, 1), BLOOM_STRENGTH, BLOOM_RADIUS, BLOOM_THRESH
      );
      composer.addPass(bloom);
      composer.addPass(new OutputPass());

      /* ---------- sizing ----------
       *  The ortho camera maps design space [0..1]^2 onto the canvas, so on a
       *  portrait phone the square design space is stretched to the tall
       *  viewport and the ∞ looks squished. On mobile we instead aspect-lock
       *  the framing to the desktop reference ratio (so the ∞ keeps the same
       *  proportions it has on desktop) and reposition it for the stacked
       *  hero. Desktop/tablet keep the original full-bleed [0..1] framing. */
      const MOBILE_MAX_W  = 700;        // below this width we reframe, not stretch
      const REF_ASPECT    = 1.6;        // desktop aspect the ∞ shapes are tuned for
      const MOBILE_VIEW_H = 2.35;       // design-units shown vertically (zoom out)
      const MOBILE_CENTER = [0.5, 0.58]; // where the framing is centered on mobile
      let orbBaseX = 0.5, orbBaseY = 0.5; // resting orb centre (frustum centre)
      let orbPtrX = 0.5, orbPtrY = 0.5;   // cursor, viewport-normalised (0..1)
      let orbCurX = 0.5, orbCurY = 0.5;   // eased orb centre — slow cursor follow
      let isMobileView = false;
      let orbPhase = 0, orbScrollVel = 0, orbLastScroll = 0; // mobile drift phase + scroll

      function resize() {
        const w = stage.clientWidth || window.innerWidth;
        const h = stage.clientHeight || window.innerHeight;
        renderer.setSize(w, h, false);
        composer.setSize(w, h);
        bloom.setSize(w, h);
        isMobileView = w < MOBILE_MAX_W;

        if (w >= MOBILE_MAX_W) {
          // desktop / tablet — original framing, unchanged
          camera.left = 0;
          camera.right = 1;
          camera.bottom = 0;
          camera.top = 1;
        } else {
          // mobile — keep the ∞ at desktop proportions (no portrait stretch),
          // zoom out so the whole shape fits, and lift it into the upper hero.
          const viewH = MOBILE_VIEW_H;
          const viewW = (viewH * (w / h)) / REF_ASPECT;
          const cx = MOBILE_CENTER[0];
          const cy = MOBILE_CENTER[1];
          camera.left = cx - viewW / 2;
          camera.right = cx + viewW / 2;
          camera.bottom = cy - viewH / 2;
          camera.top = cy + viewH / 2;
        }
        camera.updateProjectionMatrix();

        // ---- orb framing: centre it in the visible frustum, size it to the
        // viewport, and round it out against the design-unit aspect ratio ----
        const fW = camera.right - camera.left;
        const fH = camera.top - camera.bottom;
        const u = material.uniforms;
        orbBaseX = (camera.left + camera.right) / 2;
        orbBaseY = (camera.bottom + camera.top) / 2;
        u.uOrbCenter.value.set(orbBaseX, orbBaseY);
        // ~56% of viewport height on desktop; a touch smaller on mobile so it
        // crowds the stacked table text less
        u.uOrbRadius.value = (w >= MOBILE_MAX_W ? 0.28 : 0.15) * fH;
        u.uOrbAspect.value = (w * fH) / (h * fW);        // px-per-x / px-per-y
      }
      resize();
      window.addEventListener("resize", resize);

      /* ============================================================
       *  PRELOADER — reuses the SAME particle system above. It only
       *  animates the morph / draw / brightness uniforms, then hands
       *  off into the live hero (uMorph=1, uDraw=1, uComet=0, full
       *  brightness) with no visible swap.
       * ========================================================== */
      const U = material.uniforms;
      const clamp01 = (x) => Math.min(1, Math.max(0, x));
      const smooth01 = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
      const easeInOut = (k) =>
        k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      // smooth, high-end deceleration (no overshoot) for the unspool
      const easeInOutQuint = (k) =>
        k < 0.5 ? 16 * k * k * k * k * k : 1 - Math.pow(-2 * k + 2, 5) / 2;

      /* load progress drives the brightness ramp + the exit from CHARGE */
      let pageLoaded = false;
      window.addEventListener("load", () => { pageLoaded = true; });
      const imgs = Array.from(document.images);
      let imgDone = 0;
      imgs.forEach((im) => {
        if (im.complete) imgDone++;
        else {
          im.addEventListener("load", () => imgDone++);
          im.addEventListener("error", () => imgDone++);
        }
      });
      function loadProgress() {
        if (pageLoaded) return 1;
        const imgFrac = imgs.length ? imgDone / imgs.length : 1;
        const timeFrac = clamp01(simTime / (MIN_DISPLAY_TIME + 1.0)) * 0.95;
        return clamp01(Math.max(imgFrac * 0.85, timeFrac));
      }

      /* ---------- stats count-up (raise from 0) ---------- */
      const numEls = Array.from(document.querySelectorAll(".stat .num"));
      const numMeta = numEls.map((el) => {
        const raw = el.textContent.trim();
        const m = raw.replace(/,/g, "").match(/^([\d.]+)(.*)$/);
        const numStr = m ? m[1] : "0";
        const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
        return {
          el,
          target: parseFloat(numStr) || 0,
          decimals,
          suffix: m ? m[2] : "",
          comma: raw.includes(","),
          raw,
        };
      });
      function fmtNum(n, meta) {
        const s = meta.comma
          ? n.toLocaleString("en-US", {
              minimumFractionDigits: meta.decimals,
              maximumFractionDigits: meta.decimals,
            })
          : n.toFixed(meta.decimals);
        return s + meta.suffix;
      }
      let statsKicked = false;
      function kickStats() {
        if (statsKicked) return;
        statsKicked = true;
        if (reduceMotion) {
          numMeta.forEach((m) => (m.el.textContent = m.raw));
          return;
        }
        const DUR = 1600;
        numMeta.forEach((meta, i) => {
          meta.el.textContent = fmtNum(0, meta);
          setTimeout(() => {
            let startTs = null;
            const tick = (ts) => {
              if (startTs === null) startTs = ts;
              const k = Math.min(1, (ts - startTs) / DUR);
              const e = 1 - Math.pow(1 - k, 3); // easeOutCubic
              meta.el.textContent = fmtNum(meta.target * e, meta);
              if (k < 1) requestAnimationFrame(tick);
              else meta.el.textContent = meta.raw; // restore exact original
            };
            requestAnimationFrame(tick);
          }, 540 + i * 100); // line up with the .stat cascade delays
        });
      }

      let contentRevealed = false;
      function revealContent() {
        if (contentRevealed) return;
        contentRevealed = true;
        document.body.classList.add("cc-ready"); // cascade in nav, hero, UI
        kickStats();
      }

      let phase = "ignite";
      let curFlow = 0; // current flow speed (ramps from 0 -> FLOW_SPEED)
      let drawStart = 0, releaseStart = 0, settleStart = 0;

      function updatePreloader(dt) {
        if (phase === "live") return;

        if (phase === "ignite") {
          // black screen -> one white-hot bloom at the center crossing
          const k = clamp01(simTime / IGNITE_DURATION);
          U.uDraw.value = k * 0.02;                    // tiny center seed
          U.uComet.value = 2.6 * Math.sin(k * Math.PI); // flash up then ease off
          U.uPreBright.value = 0.15 + 0.2 * k;
          U.uNoiseAmp.value = NOISE_AMP * 0.4;
          curFlow = 0;
          if (k >= 1) { phase = "draw"; drawStart = simTime; }

        } else if (phase === "draw") {
          // the point accelerates and traces the full ∞, leaving a comet trail
          const k = clamp01((simTime - drawStart) / DRAW_DURATION);
          U.uDraw.value = 0.02 + easeInOut(k) * 0.98;
          U.uComet.value = 1.25;
          U.uPreBright.value = 0.45;
          U.uNoiseAmp.value = NOISE_AMP * 0.4;
          curFlow = 0;
          if (k >= 1) { phase = "charge"; }

        } else if (phase === "charge") {
          // circulate around both loops; brightness ramps with load progress
          U.uDraw.value = 1.0;
          U.uComet.value = 0.0;
          curFlow = Math.min(FLOW_SPEED, curFlow + (dt * FLOW_SPEED) / 0.6);
          U.uPreBright.value = 0.3 + 0.7 * loadProgress(); // dim 0% -> lit 100%
          U.uNoiseAmp.value = NOISE_AMP * 1.5;             // extra shimmer
          if (pageLoaded && simTime >= MIN_DISPLAY_TIME) {
            phase = "release"; releaseStart = simTime;
          }

        } else if (phase === "release") {
          // unspool: loops open and stretch into the hero arcs, center locked
          const k = clamp01((simTime - releaseStart) / RELEASE_DURATION);
          U.uMorph.value = easeInOutQuint(k);
          U.uPreBright.value = 1.0;
          curFlow = FLOW_SPEED;
          if (k >= 1) {
            U.uMorph.value = 1.0;
            phase = "settle"; settleStart = simTime;
            revealContent();
          }

        } else if (phase === "settle") {
          // relax turbulence to resting hero values, then go fully live
          const k = clamp01((simTime - settleStart) / SETTLE_DURATION);
          U.uMorph.value = 1.0;
          U.uNoiseAmp.value = NOISE_AMP * (1.5 + (1.0 - 1.5) * k);
          if (k >= 1) { U.uNoiseAmp.value = NOISE_AMP; phase = "live"; }
        }
      }

      /* ---------- pointer parallax + particle interaction ---------- */
      const heroEl = document.querySelector(".hero");
      const cardEl = document.querySelector(".video-card");
      const servicesEl = document.getElementById("services"); // ∞ -> orb morph target
      const projectsEl = document.getElementById("projects");  // orb -> shatter trigger
      let ptrX = 0.5, ptrY = 0.5; // raw pointer target over the stage
      let mx = 0.5, my = 0.5;      // eased pointer position
      let velX = 0, velY = 0;      // eased pointer velocity (momentum)
      let parX = 0, parY = 0;      // eased parallax, centered (-0.5..0.5)
      let mouseTarget = 0;          // hover-strength target

      if (!reduceMotion) {
        stage.addEventListener("pointermove", (e) => {
          const r = stage.getBoundingClientRect();
          ptrX = (e.clientX - r.left) / r.width;
          ptrY = (e.clientY - r.top) / r.height;
          mouseTarget = 1;
        });
        stage.addEventListener("pointerleave", () => {
          ptrX = 0.5; ptrY = 0.5; // ease back to center
          mouseTarget = 0;
        });
        // window-level cursor for the orb (it floats over #services, not #stage)
        window.addEventListener("pointermove", (e) => {
          orbPtrX = e.clientX / (window.innerWidth || 1);
          orbPtrY = e.clientY / (window.innerHeight || 1);
        });
      }

      function updateInteraction(dt) {
        const step = Math.max(dt, 1e-3);

        // smooth the pointer, then derive a velocity with momentum (decay)
        const fp = Math.min(1, dt * 8);
        const nmx = mx + (ptrX - mx) * fp;
        const nmy = my + (ptrY - my) * fp;
        const VMAX = 4.0; // clamp flicks (normalized / sec)
        let ivx = Math.max(-VMAX, Math.min(VMAX, (nmx - mx) / step));
        let ivy = Math.max(-VMAX, Math.min(VMAX, (nmy - my) / step));
        mx = nmx; my = nmy;
        const fv = Math.min(1, dt * 5); // lower = more lingering momentum
        velX += (ivx - velX) * fv;
        velY += (ivy - velY) * fv;

        // parallax — nav intentionally excluded; hero + card at two depths
        const followP = Math.min(1, dt * 5);
        parX += ((ptrX - 0.5) - parX) * followP;
        parY += ((ptrY - 0.5) - parY) * followP;
        if (heroEl)
          heroEl.style.translate =
            (-parX * 14).toFixed(2) + "px " + (-parY * 10).toFixed(2) + "px";
        if (cardEl)
          cardEl.style.translate =
            (-parX * 26).toFixed(2) + "px " + (-parY * 18).toFixed(2) + "px";

        U.uMouse.value.set(mx, 1.0 - my);   // design space (y up)
        U.uMouseVel.value.set(velX, -velY); // y flipped to match
        U.uMouseStrength.value +=
          (mouseTarget - U.uMouseStrength.value) * Math.min(1, dt * 4);
      }

      /* ---------- render loop (paused offscreen) ---------- */
      const clock = new THREE.Clock();
      let simTime = 0;
      let flowPhase = 0;
      let running = false;
      let rafId = 0;

      function frame() {
        const dt = Math.min(clock.getDelta(), 0.05); // cap resume spikes
        simTime += dt;
        updatePreloader(dt);
        updateInteraction(dt);

        // scroll-driven morph: ∞ in the hero, sphere once #services rises into
        // view. Only active once the preloader has handed off to the live hero.
        if (servicesEl) {
          const r = servicesEl.getBoundingClientRect();
          const vhh = window.innerHeight || 1;
          const target = phase === "live" ? clamp01((vhh - r.top) / (vhh * 0.85)) : 0;
          U.uOrb.value += (target - U.uOrb.value) * Math.min(1, dt * 6);
          const u = U.uOrb.value;
          const fW = camera.right - camera.left;
          const fH2 = camera.top - camera.bottom;

          if (isMobileView) {
            // mobile: no cursor — drift along a smooth continuous curve (summed
            // sines at non-harmonic frequencies). It is infinitely smooth, so
            // direction changes are gently curved and the speed never spikes or
            // snaps; amplitude keeps a safe margin so it stays on-screen.
            const rad = U.uOrbRadius.value;
            const ampX = Math.max(0, fW / 2 - rad / (U.uOrbAspect.value || 1));
            const ampY = Math.max(0, fH2 / 2 - rad);
            // phase advances with time AND scroll, so the orb roams livelier and
            // visibly reacts to scrolling. Scroll speed is low-passed so the
            // phase only ever advances smoothly — no jumps or spikes.
            const sy = window.scrollY || window.pageYOffset || 0;
            const sd = Math.abs(sy - orbLastScroll);
            orbLastScroll = sy;
            orbScrollVel += (sd - orbScrollVel) * Math.min(1, dt * 5);
            orbPhase += dt + orbScrollVel * 0.0035;
            const t = orbPhase;
            const px = Math.sin(t * 0.30) * 0.68 + Math.sin(t * 0.185 + 1.3) * 0.32;
            const py = Math.sin(t * 0.25 + 0.6) * 0.68 + Math.sin(t * 0.115 + 2.1) * 0.32;
            // scale by how formed the orb is so it eases out from centre, no pop
            orbCurX = orbBaseX + ampX * px * u;
            orbCurY = orbBaseY + ampY * py * u;
            U.uOrbCenter.value.set(orbCurX, orbCurY);
            U.uOrbMouseStrength.value += (0 - U.uOrbMouseStrength.value) * Math.min(1, dt * 4);
          } else {
            // desktop: orb follows the cursor in slow motion. The pull from
            // centre is scaled by how formed the orb is (gathers at centre
            // first) and damped to 0.6 of the offset so it stays on-screen.
            const FOLLOW = 0.6;
            const curX = camera.left + orbPtrX * fW;   // cursor in design space
            const curY = camera.top - orbPtrY * fH2;   // (design y is up)
            const tgtX = orbBaseX + (curX - orbBaseX) * FOLLOW * u;
            const tgtY = orbBaseY + (curY - orbBaseY) * FOLLOW * u;
            const k = Math.min(1, dt * 1.2);           // low gain => slow glide
            orbCurX += (tgtX - orbCurX) * k;
            orbCurY += (tgtY - orbCurY) * k;
            U.uOrbCenter.value.set(orbCurX, orbCurY);

            // local interaction: strength ramps up when the cursor is over the orb
            U.uOrbMouse.value.set(curX, curY);
            const rad = U.uOrbRadius.value || 1;
            const nx = ((curX - orbCurX) * U.uOrbAspect.value) / rad;
            const ny = (curY - orbCurY) / rad;
            const nd = Math.sqrt(nx * nx + ny * ny);   // cursor dist from orb (radii)
            const sTarget = (1 - smooth01(0.85, 1.7, nd)) * u;
            U.uOrbMouseStrength.value += (sTarget - U.uOrbMouseStrength.value) * Math.min(1, dt * 4);
          }
        }

        // scroll-driven shatter: as #projects rises in, the orb bursts apart
        // across the screen and settles faint behind the frosted glass panel
        if (projectsEl) {
          const pr = projectsEl.getBoundingClientRect();
          const vhh2 = window.innerHeight || 1;
          const stTarget = phase === "live" ? clamp01((vhh2 - pr.top) / (vhh2 * 0.6)) : 0;
          U.uShatter.value += (stTarget - U.uShatter.value) * Math.min(1, dt * 4);
          U.uShatterSpread.value.set(
            (camera.right - camera.left) * 0.62,
            (camera.top - camera.bottom) * 0.62
          );
        }

        // drain into the #void corridor: driven by the void's own scrub
        // progress (published by 04.js) so it stays in sync with the grid
        // crossfade. Completes by p ~ 0.06 (when the grid is fully in).
        {
          const vp = window.ccVoidP || 0;
          const drainTarget = phase === "live" ? clamp01(vp / 0.06) : 0;
          U.uDrain.value += (drainTarget - U.uDrain.value) * Math.min(1, dt * 5);
          U.uDrainCenter.value.set(
            (camera.left + camera.right) / 2,
            (camera.top + camera.bottom) / 2
          );
        }

        flowPhase += dt * curFlow;
        U.uTime.value = simTime;
        U.uFlowPhase.value = flowPhase;
        // once fully drained into the corridor there is nothing to paint —
        // skip the (bloom) render to save GPU through the long #void scroll
        if (U.uDrain.value < 0.995) composer.render();
        if (running) rafId = requestAnimationFrame(frame);
      }
      function start() {
        if (running) return;
        running = true;
        clock.getDelta(); // flush idle gap
        rafId = requestAnimationFrame(frame);
      }
      function stop() {
        running = false;
        cancelAnimationFrame(rafId);
      }

      if (reduceMotion) {
        // skip the long sequence: show the lit ∞, then settle instantly
        document.documentElement.classList.add("cc-noanim");
        U.uDraw.value = 1; U.uComet.value = 0; U.uPreBright.value = 1;
        U.uMorph.value = 0; U.uTime.value = 2.0; U.uFlowPhase.value = 0;
        phase = "live";
        composer.render(); // lit infinity
        setTimeout(() => {
          U.uMorph.value = 1.0; // instant unfold into the hero
          composer.render();
          revealContent();
        }, 200);
      } else {
        // keep rendering while EITHER the hero or the services section is in
        // view, so the ∞ -> orb morph animates across the boundary
        const visible = new Set();
        const io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (e.isIntersecting) visible.add(e.target);
              else visible.delete(e.target);
              if (e.target === servicesEl)
                servicesEl.classList.toggle("is-inview", e.isIntersecting);
            }
            visible.size ? start() : stop();
          },
          { threshold: 0 }
        );
        io.observe(stage);
        if (servicesEl) io.observe(servicesEl);
        if (projectsEl) io.observe(projectsEl);
        const voidEl = document.getElementById("void");
        if (voidEl) io.observe(voidEl); // keep rendering through the drain handoff
        document.addEventListener("visibilitychange", () => {
          document.hidden ? stop() : start();
        });
      }
