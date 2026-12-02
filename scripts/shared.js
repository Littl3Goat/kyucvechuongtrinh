// Shared utilities: CRT scanline toggle & Web Audio API retro sound effects
(function () {
  const CRT_KEY = 'kyuc_tv_crt';
  const body = document.body;

  function applyCRT(enabled) {
    if (enabled) {
      body.classList.add('crt-enabled');
    } else {
      body.classList.remove('crt-enabled');
    }
    const btn = document.getElementById('crtToggleBtn');
    if (btn) {
      btn.classList.toggle('on', enabled);
      btn.textContent = enabled ? 'CRT: BẬT' : 'CRT: TẮT';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const saved = localStorage.getItem(CRT_KEY);
    const initial = saved === null ? true : saved === 'true';
    applyCRT(initial);

    const btn = document.getElementById('crtToggleBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        const next = !body.classList.contains('crt-enabled');
        localStorage.setItem(CRT_KEY, String(next));
        applyCRT(next);
        window.TVAudio.playClick();
      });
    }

    initMobileNav();
    initAmbientParticles();
  });

  function initMobileNav() {
    const nav = document.querySelector('.tv-nav');
    const controls = document.querySelector('.tv-controls');
    if (!nav || !controls) return;

    const menuIcon = '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
    const closeIcon = '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'nav-menu-toggle';
    toggleBtn.type = 'button';
    toggleBtn.setAttribute('aria-label', 'Mở menu điều hướng');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.innerHTML = menuIcon;
    controls.appendChild(toggleBtn);

    function setMenu(open) {
      nav.classList.toggle('menu-open', open);
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.innerHTML = open ? closeIcon : menuIcon;
    }

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setMenu(!nav.classList.contains('menu-open'));
      if (window.TVAudio) window.TVAudio.playClick();
    });

    nav.querySelectorAll('.tv-channel-link').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('click', (e) => {
      if (nav.classList.contains('menu-open') && !nav.contains(e.target)) {
        setMenu(false);
      }
    });
  }

  function initAmbientParticles() {
    const canvas = document.createElement('canvas');
    canvas.id = 'bgParticles';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const path = window.location.pathname.toLowerCase();
    let theme = 'index';
    if (path.includes('chuyen-ngay-xua')) theme = 'fairy';
    else if (path.includes('vuot-len-chinh-minh')) theme = 'mekong';
    else if (path.includes('rong-vang')) theme = 'gold';

    const themes = {
      index: {
        count: 48,
        colors: ['rgba(251, 191, 36, ', 'rgba(249, 115, 22, ', 'rgba(254, 243, 199, '],
        shapes: ['circle', 'spark'],
        speedY: -0.22
      },
      fairy: {
        count: 55,
        colors: ['rgba(253, 224, 71, ', 'rgba(244, 114, 182, ', 'rgba(233, 213, 255, '],
        shapes: ['star', 'circle'],
        speedY: -0.18
      },
      mekong: {
        count: 46,
        colors: ['rgba(250, 204, 21, ', 'rgba(74, 222, 128, ', 'rgba(253, 230, 138, '],
        shapes: ['circle', 'leaf'],
        speedY: -0.2
      },
      gold: {
        count: 50,
        colors: ['rgba(250, 204, 21, ', 'rgba(234, 179, 8, ', 'rgba(254, 249, 195, '],
        shapes: ['diamond', 'spark'],
        speedY: -0.28
      }
    };

    const cfg = themes[theme];
    let w = 0, h = 0;
    const particles = [];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    for (let i = 0; i < cfg.count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.5 + Math.random() * 3.2,
        alpha: 0.14 + Math.random() * 0.34,
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.015 + Math.random() * 0.025,
        vx: (Math.random() - 0.5) * 0.25,
        vy: cfg.speedY * (0.6 + Math.random() * 0.8),
        color: cfg.colors[i % cfg.colors.length],
        shape: cfg.shapes[i % cfg.shapes.length]
      });
    }

    function drawStar(x, y, r) {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        ctx.lineTo(x + Math.cos(angle) * r * 1.8, y + Math.sin(angle) * r * 1.8);
        ctx.lineTo(x + Math.cos(angle + Math.PI / 4) * r * 0.65, y + Math.sin(angle + Math.PI / 4) * r * 0.65);
      }
      ctx.closePath();
      ctx.fill();
    }

    function drawDiamond(x, y, r) {
      ctx.beginPath();
      ctx.moveTo(x, y - r * 1.6);
      ctx.lineTo(x + r * 1.1, y);
      ctx.lineTo(x, y + r * 1.6);
      ctx.lineTo(x - r * 1.1, y);
      ctx.closePath();
      ctx.fill();
    }

    function animate() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.twinkle += p.twinkleSpeed;

        if (p.y < -20) p.y = h + 20;
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;

        const a = Math.max(0.06, p.alpha + Math.sin(p.twinkle) * 0.12);
        ctx.fillStyle = p.color + a.toFixed(2) + ')';

        if (p.shape === 'star' || p.shape === 'spark') {
          drawStar(p.x, p.y, p.r);
        } else if (p.shape === 'diamond') {
          drawDiamond(p.x, p.y, p.r);
        } else if (p.shape === 'leaf') {
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.r * 1.4, p.r * 0.7, p.twinkle * 0.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(animate);
    }

    animate();
  }

  // Lightweight Web Audio API synth for nostalgic TV effects
  let audioCtx = null;
  function getCtx() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioCtx = new AudioCtx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.12, delay = 0) {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  }

  window.TVAudio = {
    playClick() {
      playTone(620, 0.06, 'triangle', 0.08);
    },
    playFairyChime() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      notes.forEach((n, i) => playTone(n, 0.28, 'sine', 0.1, i * 0.12));
    },
    playTimerTick() {
      playTone(880, 0.05, 'square', 0.04);
    },
    playSuccessFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => playTone(n, 0.25, 'triangle', 0.12, i * 0.1));
    },
    playWrongBuzz() {
      playTone(180, 0.35, 'sawtooth', 0.1, 0);
      playTone(145, 0.4, 'sawtooth', 0.1, 0.18);
    },
    playSuspenseChord() {
      playTone(220, 0.5, 'sine', 0.08, 0);
      playTone(261.63, 0.5, 'sine', 0.08, 0.05);
      playTone(311.13, 0.5, 'sine', 0.08, 0.1);
    }
  };
})();
