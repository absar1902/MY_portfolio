/* ═══════════════════════════════════════════════
   ABSAR PORTFOLIO — main.js
   Features:
   - Three.js hero particle field + floating geometry
   - Per-project 3D canvas scenes
   - Custom cursor with magnetic effect
   - Scroll-driven reveal animations
   - Counter animations
   - Active nav tracking
   - Mobile menu
   - Scroll progress bar
═══════════════════════════════════════════════ */

'use strict';

/* ══════════════════════════════
   UTILITIES
══════════════════════════════ */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const map = (v, a1, b1, a2, b2) => a2 + ((v - a1) / (b1 - a1)) * (b2 - a2);


/* ══════════════════════════════
   SCROLL PROGRESS
══════════════════════════════ */
const progressBar = document.getElementById('scrollProgress');

function updateScrollProgress() {
  const h = document.documentElement;
  const pct = (window.scrollY / (h.scrollHeight - h.clientHeight)) * 100;
  progressBar.style.width = pct + '%';
}
window.addEventListener('scroll', updateScrollProgress, { passive: true });


/* ══════════════════════════════
   CUSTOM CURSOR
══════════════════════════════ */
const cursor       = document.getElementById('cursor');
const cursorFollow = document.getElementById('cursorFollower');

let mouseX = -100, mouseY = -100;
let followX = -100, followY = -100;

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

// Targets for magnetic effect
document.querySelectorAll('[data-cursor="large"]').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.classList.add('large');
    cursorFollow.classList.add('large');
  });
  el.addEventListener('mouseleave', () => {
    cursor.classList.remove('large');
    cursorFollow.classList.remove('large');
  });
});

function animateCursor() {
  followX = lerp(followX, mouseX, 0.1);
  followY = lerp(followY, mouseY, 0.1);

  cursor.style.left       = mouseX + 'px';
  cursor.style.top        = mouseY + 'px';
  cursorFollow.style.left = followX + 'px';
  cursorFollow.style.top  = followY + 'px';

  requestAnimationFrame(animateCursor);
}
animateCursor();


/* ══════════════════════════════
   NAVBAR
══════════════════════════════ */
const navbar     = document.getElementById('navbar');
const navBurger  = document.getElementById('navBurger');
const mobileMenu = document.getElementById('mobileMenu');
const navLinks   = document.querySelectorAll('.nav-links a');

// Scroll → add glass effect
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// Burger
navBurger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});
document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// Active link tracking
const sections = document.querySelectorAll('section[id]');
const observerNav = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
      });
    }
  });
}, { threshold: 0.35 });
sections.forEach(s => observerNav.observe(s));


/* ══════════════════════════════
   REVEAL ON SCROLL
══════════════════════════════ */
const reveals = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
reveals.forEach(el => revealObserver.observe(el));


/* ══════════════════════════════
   COUNTER ANIMATION
══════════════════════════════ */
function animateCount(el, target, duration = 1400) {
  const start    = performance.now();
  const isLarge  = target > 100;
  const ease     = t => 1 - Math.pow(1 - t, 3);

  function step(now) {
    const t   = clamp((now - start) / duration, 0, 1);
    const val = Math.round(ease(t) * target);
    el.textContent = isLarge ? val.toLocaleString() : val;
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = isLarge ? target.toLocaleString() : target;
  }
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el     = entry.target;
      const target = parseInt(el.dataset.count);
      animateCount(el, target);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.metric-val[data-count]').forEach(el => counterObserver.observe(el));


/* ══════════════════════════════
   THREE.JS — HERO SCENE
══════════════════════════════ */
(function initHeroScene() {
  const canvas   = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, 60);

  /* ── Particle field ── */
  const COUNT    = 2200;
  const positions = new Float32Array(COUNT * 3);
  const sizes     = new Float32Array(COUNT);
  const alphas    = new Float32Array(COUNT);

  for (let i = 0; i < COUNT; i++) {
    const i3 = i * 3;
    const r  = 80 + Math.random() * 60;
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);
    positions[i3]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i3 + 2] = r * Math.cos(phi);
    sizes[i]  = Math.random() * 1.8 + 0.4;
    alphas[i] = Math.random() * 0.6 + 0.2;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('size',     new THREE.BufferAttribute(sizes, 1));

  const pMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime:  { value: 0 },
      uColor: { value: new THREE.Color(0xa8ff3e) },
    },
    vertexShader: `
      attribute float size;
      uniform float uTime;
      varying float vAlpha;
      void main() {
        vAlpha = 0.3 + 0.3 * sin(position.x * 0.05 + uTime * 0.8);
        vec3 pos = position;
        pos.y += sin(uTime * 0.4 + position.x * 0.03) * 0.6;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = size * (300.0 / -gl_Position.z);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float alpha = (1.0 - d * 2.0) * vAlpha;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
  });

  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* ── Floating wireframe shapes ── */
  const shapes = [];
  const shapeData = [
    { geo: new THREE.IcosahedronGeometry(8, 1),  pos: [ 30, 8, -20],  speed: 0.003 },
    { geo: new THREE.OctahedronGeometry(5, 0),   pos: [-28, -6, -15], speed: 0.005 },
    { geo: new THREE.TorusGeometry(6, 1.5, 8, 24), pos: [10, -20, -25], speed: 0.004 },
    { geo: new THREE.TetrahedronGeometry(4.5, 0), pos: [-12, 18, -18], speed: 0.006 },
  ];

  shapeData.forEach(({ geo, pos, speed }) => {
    const mat  = new THREE.MeshBasicMaterial({
      color: 0xa8ff3e,
      wireframe: true,
      transparent: true,
      opacity: 0.06,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.userData = { speed, phase: Math.random() * Math.PI * 2 };
    scene.add(mesh);
    shapes.push(mesh);
  });

  /* ── Grid plane ── */
  const gridGeo  = new THREE.PlaneGeometry(180, 180, 24, 24);
  const gridMat  = new THREE.MeshBasicMaterial({
    color: 0xa8ff3e,
    wireframe: true,
    transparent: true,
    opacity: 0.018,
  });
  const grid = new THREE.Mesh(gridGeo, gridMat);
  grid.rotation.x = -Math.PI / 2;
  grid.position.y = -35;
  scene.add(grid);

  /* ── Mouse parallax ── */
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  window.addEventListener('mousemove', e => {
    tmx = (e.clientX / window.innerWidth  - 0.5) * 2;
    tmy = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  /* ── Resize ── */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* ── Render loop ── */
  let t = 0;
  function render() {
    requestAnimationFrame(render);
    t += 0.01;
    pMat.uniforms.uTime.value = t;

    mx = lerp(mx, tmx, 0.04);
    my = lerp(my, tmy, 0.04);
    camera.position.x = mx * 4;
    camera.position.y = -my * 3;
    camera.lookAt(0, 0, 0);

    particles.rotation.y = t * 0.04;
    particles.rotation.x = t * 0.015;

    shapes.forEach(mesh => {
      mesh.rotation.x += mesh.userData.speed;
      mesh.rotation.y += mesh.userData.speed * 0.7;
      mesh.position.y += Math.sin(t * 0.6 + mesh.userData.phase) * 0.03;
    });

    // Fade out hero canvas on scroll
    const heroAlpha = clamp(1 - window.scrollY / (window.innerHeight * 0.7), 0, 1);
    renderer.domElement.style.opacity = heroAlpha;

    renderer.render(scene, camera);
  }
  render();
})();


/* ══════════════════════════════
   THREE.JS — PROJECT MINI SCENES
══════════════════════════════ */
function initProjectScene(canvas, type) {
  if (!canvas || typeof THREE === 'undefined') return;

  const W = canvas.offsetWidth  || 420;
  const H = canvas.offsetHeight || 315;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(W, H);
  renderer.setClearColor(0x0f0f1e, 1);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 100);
  camera.position.set(0, 0, 20);

  /* ambient + point */
  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  const pointLight = new THREE.PointLight(0xa8ff3e, 3, 40);
  pointLight.position.set(8, 8, 8);
  scene.add(pointLight);

  const pointLight2 = new THREE.PointLight(0x38f0e0, 1.5, 30);
  pointLight2.position.set(-8, -4, 5);
  scene.add(pointLight2);

  const objects = [];

  if (type === 'seo') {
    /* SEO bot → glowing sphere + orbiting ring */
    const sphereGeo = new THREE.SphereGeometry(3.5, 32, 32);
    const sphereMat = new THREE.MeshPhongMaterial({
      color: 0x0a1a08,
      emissive: 0x1a3a0a,
      shininess: 120,
      wireframe: false,
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    scene.add(sphere);
    objects.push({ mesh: sphere, rx: 0.003, ry: 0.006 });

    // Wireframe overlay
    const wireMat = new THREE.MeshBasicMaterial({ color: 0xa8ff3e, wireframe: true, transparent: true, opacity: 0.12 });
    const wire    = new THREE.Mesh(sphereGeo, wireMat);
    scene.add(wire);
    objects.push({ mesh: wire, rx: 0.003, ry: 0.006 });

    // Orbiting torus
    const ringGeo = new THREE.TorusGeometry(5.5, 0.08, 8, 60);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xa8ff3e, transparent: true, opacity: 0.35 });
    const ring    = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 3;
    scene.add(ring);
    objects.push({ mesh: ring, rx: 0.008, ry: 0.005 });

    // Particles around sphere
    const pCount = 400;
    const pPos   = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const r = 7 + Math.random() * 4;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      pPos[i*3]   = r * Math.sin(p) * Math.cos(t);
      pPos[i*3+1] = r * Math.sin(p) * Math.sin(t);
      pPos[i*3+2] = r * Math.cos(p);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pts = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xa8ff3e, size: 0.06, transparent: true, opacity: 0.5 }));
    scene.add(pts);
    objects.push({ mesh: pts, rx: 0.001, ry: 0.004 });

  } else if (type === 'lms') {
    /* LMS → stacked planes like UI layers */
    const colors   = [0x38f0e0, 0xa8ff3e, 0xff4f8b, 0xffb03e];
    const layerGap = 1.4;
    for (let i = 0; i < 4; i++) {
      const geo = new THREE.BoxGeometry(7 - i * 0.6, 4.5 - i * 0.3, 0.08);
      const mat = new THREE.MeshPhongMaterial({
        color: colors[i],
        transparent: true,
        opacity: 0.18 - i * 0.02,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.z = -i * layerGap;
      mesh.rotation.x = 0.12;
      mesh.rotation.y = 0.08;
      scene.add(mesh);
      objects.push({ mesh, rx: 0.001, ry: 0.003, layer: true, offset: i });

      // Edges
      const edges = new THREE.EdgesGeometry(geo);
      const line  = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: colors[i], transparent: true, opacity: 0.6 }));
      line.position.copy(mesh.position);
      line.rotation.copy(mesh.rotation);
      scene.add(line);
    }

    // Floating dots
    const dotCount = 300;
    const dotPos   = new Float32Array(dotCount * 3);
    for (let i = 0; i < dotCount; i++) {
      dotPos[i*3]   = (Math.random() - 0.5) * 20;
      dotPos[i*3+1] = (Math.random() - 0.5) * 14;
      dotPos[i*3+2] = (Math.random() - 0.5) * 10;
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
    scene.add(new THREE.Points(dotGeo, new THREE.PointsMaterial({ color: 0x38f0e0, size: 0.07, transparent: true, opacity: 0.45 })));
  }

  /* Mouse interact */
  let lmx = 0, lmy = 0;
  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    lmx = ((e.clientX - rect.left) / W - 0.5) * 2;
    lmy = -((e.clientY - rect.top)  / H - 0.5) * 2;
  });

  let cmx = 0, cmy = 0, ct = 0;
  function renderProj() {
    requestAnimationFrame(renderProj);
    ct += 0.01;
    cmx = lerp(cmx, lmx, 0.05);
    cmy = lerp(cmy, lmy, 0.05);

    pointLight.position.x = cmx * 10;
    pointLight.position.y = cmy * 8;

    objects.forEach(obj => {
      if (obj.layer) {
        obj.mesh.rotation.y = 0.08 + cmx * 0.15 + Math.sin(ct * 0.5 + obj.offset * 0.5) * 0.04;
        obj.mesh.rotation.x = 0.12 + cmy * 0.1;
      } else {
        obj.mesh.rotation.x += obj.rx;
        obj.mesh.rotation.y += obj.ry;
      }
    });

    renderer.render(scene, camera);
  }

  // Only run when visible
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { renderProj(); io.disconnect(); }
    });
  }, { threshold: 0.2 });
  io.observe(canvas);

  // Resize
  const resizeObs = new ResizeObserver(() => {
    const nW = canvas.offsetWidth;
    const nH = canvas.offsetHeight;
    if (nW && nH) {
      renderer.setSize(nW, nH);
      camera.aspect = nW / nH;
      camera.updateProjectionMatrix();
    }
  });
  resizeObs.observe(canvas);
}

// Init project canvases
document.querySelectorAll('.project-3d').forEach(canvas => {
  initProjectScene(canvas, canvas.dataset.project);
});


/* ══════════════════════════════
   MAGNETIC BUTTONS
══════════════════════════════ */
document.querySelectorAll('.btn-primary, .btn-outline, .nav-hire').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const rect = btn.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    const dx   = (e.clientX - cx) * 0.22;
    const dy   = (e.clientY - cy) * 0.22;
    btn.style.transform = `translate(${dx}px, ${dy}px) translateY(-2px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
});


/* ══════════════════════════════
   SECTION PARALLAX TILT (cards)
══════════════════════════════ */
document.querySelectorAll('.timeline-card, .edu-card, .skill-block').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x    = (e.clientX - rect.left) / rect.width  - 0.5;
    const y    = (e.clientY - rect.top)  / rect.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-3px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.5s ease';
  });
  card.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.1s ease, border-color 0.2s';
  });
});


/* ══════════════════════════════
   HERO TEXT GLITCH HOVER
══════════════════════════════ */
const heroTitle = document.querySelector('.hero-title');
if (heroTitle) {
  heroTitle.addEventListener('mouseenter', () => {
    heroTitle.style.filter = 'drop-shadow(0 0 20px rgba(168,255,62,0.3))';
  });
  heroTitle.addEventListener('mouseleave', () => {
    heroTitle.style.filter = '';
  });
}


/* ══════════════════════════════
   TYPED SUBTITLE EFFECT
══════════════════════════════ */
(function typedEffect() {
  const texts = [
    'Building fast, scalable web applications with React.js & FastAPI.',
    'Turning ideas into products that actually ship.',
    'Full-stack developer. Problem solver. Builder.',
  ];
  const el = document.querySelector('.hero-sub');
  if (!el) return;

  let ti = 0, ci = 0, deleting = false;
  const BASE  = '';
  const DELAY_TYPE   = 42;
  const DELAY_DELETE = 24;
  const DELAY_PAUSE  = 2600;

  function type() {
    const current = texts[ti];
    if (!deleting) {
      el.innerHTML = BASE + current.slice(0, ci + 1) + '<span style="border-right:2px solid var(--green);margin-left:1px;animation:blink 0.8s step-end infinite">​</span>';
      ci++;
      if (ci === current.length) {
        deleting = true;
        setTimeout(type, DELAY_PAUSE);
        return;
      }
    } else {
      el.innerHTML = BASE + current.slice(0, ci - 1) + '<span style="border-right:2px solid var(--green);margin-left:1px">​</span>';
      ci--;
      if (ci === 0) {
        deleting = false;
        ti = (ti + 1) % texts.length;
      }
    }
    setTimeout(type, deleting ? DELAY_DELETE : DELAY_TYPE);
  }

  // Start after hero animation completes
  setTimeout(type, 2000);
})();


/* ══════════════════════════════
   SMOOTH ANCHOR SCROLL
══════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const navH   = document.getElementById('navbar')?.offsetHeight || 68;
    const top    = target.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ══════════════════════════════
   CSS BLINK KEYFRAME INJECTION
══════════════════════════════ */
const blinkStyle = document.createElement('style');
blinkStyle.textContent = `@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }`;
document.head.appendChild(blinkStyle);


/* ══════════════════════════════
   LOG
══════════════════════════════ */
console.log('%c ABSAR DEV. ', 'background:#a8ff3e;color:#06060c;font-size:20px;font-weight:bold;padding:4px 8px;border-radius:4px;');
console.log('%c Portfolio loaded. Built by Absar — github.com/absar1902', 'color:#a8ff3e;font-size:12px;');
