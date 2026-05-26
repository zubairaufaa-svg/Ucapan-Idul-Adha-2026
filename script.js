/* ============================================
   IDUL ADHA 1447 H — CINEMATIC GREETING
   script.js — Full Rewrite (Vanilla JS)
   ============================================ */

'use strict';

// ══════════════════════════════════════════════
// 1. GOLDEN PARTICLE SYSTEM (Canvas API)
//    Creates falling golden light particles with
//    depth-of-field (size/speed/opacity by z-layer)
// ══════════════════════════════════════════════

const ParticleSystem = (() => {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return { init: () => {} };
  const ctx = canvas.getContext('2d');

  let W = 0, H = 0;
  let particles = [];
  let raf = null;

  // ── Particle factory ──
  class Particle {
    constructor(scatter) {
      this.z = Math.random();                       // depth: 0=far, 1=near
      this.x = Math.random() * W;
      this.y = scatter ? Math.random() * H : Math.random() * -H;
      this.r = (0.4 + this.z * 2.5) * (0.7 + Math.random() * 0.6);
      this.vy = (0.15 + this.z * 0.65) * (0.6 + Math.random() * 0.8);
      this.vx = (Math.random() - 0.5) * 0.25;
      this.baseAlpha = 0.08 + this.z * 0.5;
      this.alpha = this.baseAlpha;
      this.twinkleSpeed = 0.003 + Math.random() * 0.006;
      this.twinklePhase = Math.random() * Math.PI * 2;
      // Gold hue variation
      const hue = 40 + Math.random() * 12;
      const sat = 68 + Math.random() * 22;
      const lit = 52 + Math.random() * 22 + this.z * 10;
      this.hsl = `${hue},${sat}%,${lit}%`;
    }
    update(t) {
      this.y += this.vy;
      this.x += this.vx;
      // Twinkling
      this.alpha = this.baseAlpha + Math.sin(t * this.twinkleSpeed + this.twinklePhase) * 0.15;
      if (this.alpha < 0.02) this.alpha = 0.02;
      // Wrap around
      if (this.y > H + 20) { this.y = -20; this.x = Math.random() * W; }
      if (this.x < -20) this.x = W + 20;
      if (this.x > W + 20) this.x = -20;
    }
    draw() {
      // Glow ring for near particles
      if (this.z > 0.55) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hsl},${this.alpha * 0.12})`;
        ctx.fill();
      }
      // Core dot
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${this.hsl},${this.alpha})`;
      ctx.fill();
    }
  }

  function count() {
    return Math.min(Math.max(Math.floor((W * H) / 7000), 40), 180);
  }

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  let t = 0;
  function loop() {
    t++;
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update(t);
      particles[i].draw();
    }
    raf = requestAnimationFrame(loop);
  }

  function init() {
    resize();
    const n = count();
    particles = [];
    for (let i = 0; i < n; i++) particles.push(new Particle(true));
    loop();
  }

  // Debounced resize
  let rto;
  window.addEventListener('resize', () => {
    clearTimeout(rto);
    rto = setTimeout(() => {
      resize();
      const target = count();
      while (particles.length < target) particles.push(new Particle(true));
      while (particles.length > target) particles.pop();
    }, 250);
  });

  return { init };
})();


// ══════════════════════════════════════════════
// 2. SCROLL-REVEAL FOR GLASS CARDS
//    Adds .revealed class when cards enter viewport
// ══════════════════════════════════════════════

const ScrollReveal = (() => {
  function init() {
    const cards = document.querySelectorAll('.glass-card');
    if (!cards.length) return;

    // Stagger delay per card
    cards.forEach((card, i) => {
      card.style.transitionDelay = `${i * 0.1}s`;
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);   // animate only once
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    });

    cards.forEach(card => observer.observe(card));
  }

  return { init };
})();


// ══════════════════════════════════════════════
// 3. MOUSE PARALLAX ON HERO
//    Subtle parallax shift on hero content and
//    animals based on cursor position
// ══════════════════════════════════════════════

const HeroParallax = (() => {
  const hero = document.getElementById('hero');
  if (!hero) return { init: () => {} };

  const content = hero.querySelector('.hero-content');
  const stage = hero.querySelector('.animals-stage');
  const floats = hero.querySelector('.floating-decor');

  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;
  let active = false;

  function onMouseMove(e) {
    const rect = hero.getBoundingClientRect();
    // Normalised -1 to 1
    targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    active = true;
  }

  function onMouseLeave() {
    targetX = 0;
    targetY = 0;
  }

  function animate() {
    // Smooth lerp
    currentX += (targetX - currentX) * 0.06;
    currentY += (targetY - currentY) * 0.06;

    if (content) {
      content.style.transform = `translate(${currentX * -8}px, ${currentY * -5}px)`;
    }
    if (stage) {
      stage.style.transform = `translate(${currentX * 12}px, ${currentY * 8}px)`;
    }
    if (floats) {
      floats.style.transform = `translate(${currentX * -15}px, ${currentY * -10}px)`;
    }

    requestAnimationFrame(animate);
  }

  function init() {
    hero.addEventListener('mousemove', onMouseMove);
    hero.addEventListener('mouseleave', onMouseLeave);
    animate();
  }

  return { init };
})();


// ══════════════════════════════════════════════
// 4. SMOOTH SCROLL LINK
//    Handles the "Lihat Makna Qurban" CTA
// ══════════════════════════════════════════════

const SmoothScroll = (() => {
  function init() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const id = anchor.getAttribute('href');
        const target = document.querySelector(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }
  return { init };
})();


// ══════════════════════════════════════════════
// 5. TILT EFFECTS (Mouse hover 3D tilt)
//    Tilt glass cards dynamically on mouse hover
// ══════════════════════════════════════════════

const TiltEffect = (() => {
  function init() {
    // ── Glass Cards Tilt ──
    const cards = document.querySelectorAll('.glass-card');
    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;

        const rotY = ((x - cx) / cx) * 6;
        const rotX = ((cy - y) / cy) * 6;

        card.style.transform = `translateY(-6px) perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform 0.5s cubic-bezier(0.4,0,0.2,1)';
        card.style.transform = 'translateY(0) perspective(600px) rotateX(0) rotateY(0)';
        setTimeout(() => { card.style.transition = ''; }, 500);
      });
    });
  }

  return { init };
})();


// ══════════════════════════════════════════════
// 6. MAKNA SECTION PARALLAX (Closing card gentle float)
// ══════════════════════════════════════════════

const ClosingReveal = (() => {
  function init() {
    const closing = document.querySelector('.makna-closing');
    if (!closing) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          closing.style.opacity = '1';
          closing.style.transform = 'translateY(0)';
          observer.unobserve(closing);
        }
      });
    }, { threshold: 0.2 });

    // Initial hidden state
    closing.style.opacity = '0';
    closing.style.transform = 'translateY(30px)';
    closing.style.transition = 'all 0.8s cubic-bezier(0.4,0,0.2,1)';

    observer.observe(closing);
  }
  return { init };
})();


// ══════════════════════════════════════════════
// 7. BACKGROUND ROAMING & MOUSE EVADING ANIMALS (Flee/Evade System)
// ══════════════════════════════════════════════

const AnimalRoamerSystem = (() => {
  let mouseX = -1000;
  let mouseY = -1000;
  let W = window.innerWidth;
  let H = window.innerHeight;

  // Track cursor and touch positions
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouseX = -1000;
    mouseY = -1000;
  });
  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      mouseX = e.touches[0].clientX;
      mouseY = e.touches[0].clientY;
    }
  }, { passive: true });
  window.addEventListener('touchend', () => {
    mouseX = -1000;
    mouseY = -1000;
  });

  window.addEventListener('resize', () => {
    W = window.innerWidth;
    H = window.innerHeight;
  });

  class Roamer {
    constructor(id, initialX, initialY, speedFactor) {
      this.el = document.getElementById(id);
      if (!this.el) return;
      this.x = initialX;
      this.y = initialY;
      this.vx = 0;
      this.vy = 0;
      this.targetX = Math.random() * W;
      this.targetY = Math.random() * H;
      this.speedFactor = speedFactor; // speed tuning by animal type
      this.fleeRadius = 180;
      this.scaleX = 1;
      this.isFleeing = false;
      // Get the rendered size of element
      this.width = this.el.offsetWidth || 150;
      this.height = this.el.offsetHeight || 150;
    }

    update() {
      if (!this.el) return;

      const centerX = this.x + this.width / 2;
      const centerY = this.y + this.height / 2;

      // Distance to mouse
      const dx = centerX - mouseX;
      const dy = centerY - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < this.fleeRadius && mouseX > -500) {
        // Fleeing state (evade cursor)
        this.isFleeing = true;
        this.el.classList.add('fleeing');

        // Acceleration vector pointing directly away from mouse
        const force = ((this.fleeRadius - dist) / this.fleeRadius) * 1.5;
        const fx = dx / dist;
        const fy = dy / dist;

        this.vx += fx * force * 4.5;
        this.vy += fy * force * 4.5;
      } else {
        // Wandering state
        this.isFleeing = false;
        this.el.classList.remove('fleeing');

        // Check if target reached
        const tdx = this.targetX - this.x;
        const tdy = this.targetY - this.y;
        const tdist = Math.sqrt(tdx * tdx + tdy * tdy);

        if (tdist < 20 || Math.random() < 0.002) {
          // Select new random target coordinate
          this.targetX = Math.random() * (W - this.width);
          this.targetY = Math.random() * (H - this.height);
        }

        // Steer towards target
        if (tdist > 0) {
          this.vx += (tdx / tdist) * 0.045 * this.speedFactor;
          this.vy += (tdy / tdist) * 0.045 * this.speedFactor;
        }
      }

      // Apply drag
      this.vx *= 0.94;
      this.vy *= 0.94;

      // Limit speed caps
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      const maxSpeed = this.isFleeing ? 12 : 1.2 * this.speedFactor;
      if (speed > maxSpeed) {
        this.vx = (this.vx / speed) * maxSpeed;
        this.vy = (this.vy / speed) * maxSpeed;
      }

      // Update positions
      this.x += this.vx;
      this.y += this.vy;

      // Bounce off screen boundaries
      const margin = 20;
      if (this.x < margin) {
        this.x = margin;
        this.vx *= -1.5;
        this.targetX = Math.random() * (W - this.width);
      } else if (this.x > W - this.width - margin) {
        this.x = W - this.width - margin;
        this.vx *= -1.5;
        this.targetX = Math.random() * (W - this.width);
      }

      if (this.y < margin) {
        this.y = margin;
        this.vy *= -1.5;
        this.targetY = Math.random() * (H - this.height);
      } else if (this.y > H - this.height - margin) {
        this.y = H - this.height - margin;
        this.vy *= -1.5;
        this.targetY = Math.random() * (H - this.height);
      }

      // Flip scale depending on velocity direction
      // SVG original faces left.
      // Moving left (vx < -0.1) -> scaleX = 1
      // Moving right (vx > 0.1) -> scaleX = -1
      if (this.vx < -0.2) {
        this.scaleX = 1;
      } else if (this.vx > 0.2) {
        this.scaleX = -1;
      }

      // Render transform
      this.el.style.transform = `translate3d(${this.x}px, ${this.y}px, 0) scaleX(${this.scaleX})`;
    }
  }

  let roamers = [];
  function init() {
    // Wait slightly to let page layout render to fetch element sizes
    setTimeout(() => {
      roamers = [
        new Roamer('roamer-goat', W * 0.15, H * 0.65, 0.95),
        new Roamer('roamer-camel', W * 0.45, H * 0.55, 1.1),
        new Roamer('roamer-cow', W * 0.75, H * 0.6, 0.8)
      ];
      loop();
    }, 200);
  }

  function loop() {
    for (let i = 0; i < roamers.length; i++) {
      roamers[i].update();
    }
    requestAnimationFrame(loop);
  }

  return { init };
})();


// ══════════════════════════════════════════════
// INITIALIZATION
// ══════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  ParticleSystem.init();
  ScrollReveal.init();
  HeroParallax.init();
  SmoothScroll.init();
  TiltEffect.init();
  AnimalRoamerSystem.init();
  ClosingReveal.init();

  console.log('🕌 Selamat Hari Raya Idul Adha 1447 H — Website Ready');
});
