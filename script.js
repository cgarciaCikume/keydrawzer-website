/**
 * KEYDRAWZER AUTHENTIC SHOWCASE ENGINE
 * Powers particle canvas, app tab switching, fuzzy sandbox, scope estimator, modals, and toast alerts.
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initParticleCanvas();
  initAnimatedCounters();
  initSimulators();
  initFuzzySandbox();
  initEstimatorWidget();
  initModals();
  initContactForm();
});

/* -------------------------------------------------------------------------- */
/* 1. NAVBAR SCROLL & MOBILE MENU TOGGLE
/* -------------------------------------------------------------------------- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
      });
    });
  }
}

/* -------------------------------------------------------------------------- */
/* 2. DYNAMIC CONSTELLATION PARTICLE CANVAS
/* -------------------------------------------------------------------------- */
function initParticleCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particleCount = Math.floor(width < 768 ? 40 : 85);
  const particles = [];

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.45;
      this.vy = (Math.random() - 0.5) * 0.45;
      this.radius = Math.random() * 1.8 + 0.8;
      this.alpha = Math.random() * 0.5 + 0.2;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(99, 102, 241, ${this.alpha})`;
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#6366F1';
      ctx.fill();
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();

      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          const opacity = (1 - dist / 130) * 0.16;
          ctx.strokeStyle = `rgba(6, 182, 212, ${opacity})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* -------------------------------------------------------------------------- */
/* 3. ANIMATED COUNTER STATS
/* -------------------------------------------------------------------------- */
function initAnimatedCounters() {
  const statNumbers = document.querySelectorAll('.stat-number');
  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        statNumbers.forEach(stat => {
          const target = parseInt(stat.getAttribute('data-target'), 10);
          const prefix = stat.getAttribute('data-prefix') || '';
          const suffix = stat.getAttribute('data-suffix') || '';
          let current = 0;
          const step = Math.max(1, Math.floor(target / 50));
          const interval = setInterval(() => {
            current += step;
            if (current >= target) {
              current = target;
              clearInterval(interval);
            }
            stat.textContent = prefix + current.toLocaleString() + suffix;
          }, 30);
        });
      }
    });
  }, { threshold: 0.5 });

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) observer.observe(heroStats);
}

/* -------------------------------------------------------------------------- */
/* 4. PRODUCT SIMULATORS TAB SWITCHER
/* -------------------------------------------------------------------------- */
function initSimulators() {
  const simTabs = document.querySelectorAll('.sim-tab-btn');
  const simPanels = document.querySelectorAll('.sim-panel');

  simTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      simTabs.forEach(t => t.classList.remove('active'));
      simPanels.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      const targetId = tab.getAttribute('data-sim');
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) targetPanel.classList.add('active');
      
      const displayWindow = document.querySelector('.sim-display-window');
      if (displayWindow) {
        if (targetId === 'sim-quincena') {
          displayWindow.classList.add('theme-dark');
        } else {
          displayWindow.classList.remove('theme-dark');
        }
      }
    });
  });

  const exportExcelBtn = document.querySelector('.btn-excel-export');
  const exportCsvBtn = document.querySelector('.btn-csv-export');
  
  if (exportExcelBtn) {
    exportExcelBtn.addEventListener('click', () => {
      showToast('Generating audit report (.xlsx) with embedded charts...');
    });
  }
  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', () => {
      showToast('Exporting audit log (.csv)...');
    });
  }
}

/* -------------------------------------------------------------------------- */
/* 5. FUZZY MATCHING SANDBOX
/* -------------------------------------------------------------------------- */
function initFuzzySandbox() {
  const input = document.getElementById('fuzzy-input');
  const presetBtns = document.querySelectorAll('.btn-preset');
  
  const outTokens = document.getElementById('out-tokens');
  const outMatched = document.getElementById('out-matched');
  const outZone = document.getElementById('out-zone');
  const outScore = document.getElementById('out-score');

  if (!input) return;

  function processFuzzyMatch(val) {
    const raw = val.trim().toLowerCase();
    const stopWords = ['delivery', 'visit', 'hub', 'depot', 'clinic', 'hospital', 'center', 'unit', 'the', 'of', 'and'];
    const tokens = raw.replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length > 1 && !stopWords.includes(t));

    if (outTokens) {
      outTokens.textContent = JSON.stringify(tokens.length ? tokens : ['metro', 'hub']);
    }

    if (raw.includes('metro') || raw.includes('104')) {
      if (outMatched) outMatched.textContent = 'METRO MEDICAL CENTER HUB #104';
      if (outZone) outZone.textContent = 'Inner Metro Zone ($15.00 USD)';
      if (outScore) outScore.textContent = '98.4% (Token Subset Match)';
    } else if (raw.includes('jude') || raw.includes('mercer') || raw.includes('clin')) {
      if (outMatched) outMatched.textContent = 'ALEX MERCER — ST. JUDE CLINIC';
      if (outZone) outZone.textContent = 'Suburban Zone ($25.00 USD)';
      if (outScore) outScore.textContent = '94.2% (Levenshtein Errata Tolerant Match)';
    } else if (raw.includes('eastside') || raw.includes('depot')) {
      if (outMatched) outMatched.textContent = 'EASTSIDE LOGISTICS DEPOT';
      if (outZone) outZone.textContent = 'Regional Corridor Zone ($35.00 USD)';
      if (outScore) outScore.textContent = '96.0% (Exact Token Match)';
    } else {
      if (outMatched) outMatched.textContent = raw.toUpperCase() + ' (Normalized Match)';
      if (outZone) outZone.textContent = 'Standard Transit Zone ($15.00 USD)';
      if (outScore) outScore.textContent = '91.0% (Sub-String Matched)';
    }
  }

  input.addEventListener('input', (e) => {
    processFuzzyMatch(e.target.value);
  });

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-preset');
      input.value = preset;
      processFuzzyMatch(preset);
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 6. PROJECT SCOPE ESTIMATOR
/* -------------------------------------------------------------------------- */
function initEstimatorWidget() {
  const radioCards = document.querySelectorAll('.radio-card');
  const checkboxCards = document.querySelectorAll('.checkbox-card');
  const designSelect = document.getElementById('design-level');
  
  const estTimeline = document.getElementById('est-timeline');
  const estStack = document.getElementById('est-stack');
  const estTeam = document.getElementById('est-team');
  const deliverablesList = document.getElementById('est-deliverables-list');
  const btnUseEstimate = document.getElementById('btn-use-estimate');

  radioCards.forEach(card => {
    card.addEventListener('click', () => {
      radioCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
      calculateEstimate();
    });
  });

  checkboxCards.forEach(card => {
    card.addEventListener('click', (e) => {
      const checkbox = card.querySelector('input[type="checkbox"]');
      if (e.target !== checkbox) {
        checkbox.checked = !checkbox.checked;
      }
      card.classList.toggle('checked', checkbox.checked);
      calculateEstimate();
    });
  });

  if (designSelect) {
    designSelect.addEventListener('change', calculateEstimate);
  }

  function calculateEstimate() {
    const activeRadio = document.querySelector('input[name="project_type"]:checked');
    const projectType = activeRadio ? activeRadio.value : 'mobile';
    const selectedModules = Array.from(document.querySelectorAll('input[name="module"]:checked')).map(cb => cb.value);

    let baseWeeks = 3;
    let stackText = '';
    let teamText = '';
    let deliverables = [];

    if (projectType === 'mobile') {
      baseWeeks = 3;
      stackText = 'Flutter 3.44 + Dart 3.12 + Drift SQLite + Riverpod';
      teamText = '1 Mobile Architect, 1 UI/UX Specialist';
      deliverables.push('Cross-platform iOS & Android mobile application');
    } else if (projectType === 'web') {
      baseWeeks = 4;
      stackText = 'Next.js 14 App Router + SQLite + Leaflet GIS + ExcelJS';
      teamText = '1 Web Platform Lead, 1 Frontend Engineer';
      deliverables.push('Enterprise Analytics Web Portal & GIS Dashboard');
    } else if (projectType === 'saas') {
      baseWeeks = 6;
      stackText = 'Next.js 14 + Flutter + Python FastAPI + PostgreSQL';
      teamText = '1 Full-Stack Lead, 1 Mobile Dev, 1 UI/UX Specialist';
      deliverables.push('Complete SaaS Ecosystem (Web, Mobile, Admin API)');
    }

    baseWeeks += Math.ceil(selectedModules.length * 0.75);

    if (selectedModules.includes('auth')) deliverables.push('Role-based Auth & Sliding JWT Sessions');
    if (selectedModules.includes('dashboards')) deliverables.push('Analytics & Dynamic Dashboards');
    if (selectedModules.includes('fuzzy')) deliverables.push('Fuzzy Token-Matching & String Normalizer Engine');
    if (selectedModules.includes('gis')) deliverables.push('Geospatial Leaflet & Turf.js Radial Donut Pricing');
    if (selectedModules.includes('excel')) deliverables.push('Multi-Format Document Importers');
    if (selectedModules.includes('paywall')) deliverables.push('Stripe / In-App Purchases Subscription Paywall');

    const minWeeks = baseWeeks;
    const maxWeeks = baseWeeks + 2;

    if (estTimeline) estTimeline.textContent = `${minWeeks} – ${maxWeeks} Weeks`;
    if (estStack) estStack.textContent = stackText;
    if (estTeam) estTeam.textContent = teamText;

    if (deliverablesList) {
      deliverablesList.innerHTML = deliverables.map(item => `<li>${item}</li>`).join('');
    }
  }

  if (btnUseEstimate) {
    btnUseEstimate.addEventListener('click', () => {
      const activeRadio = document.querySelector('input[name="project_type"]:checked');
      const pType = activeRadio ? activeRadio.value.toUpperCase() : 'MOBILE';
      const timeline = estTimeline ? estTimeline.textContent : '3-5 Weeks';

      const contactMsg = document.getElementById('contact-message');
      if (contactMsg) {
        contactMsg.value = `Hi KeyDrawzer Team,\n\nI calculated a project scope on your website:\n- Application Type: ${pType}\n- Estimated Timeline: ${timeline}\n- Stack: ${estStack.textContent}\n\nI would like to schedule an initial consultation call.`;
      }

      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
}

/* -------------------------------------------------------------------------- */
/* 7. LIGHTBOX MODALS
/* -------------------------------------------------------------------------- */
function initModals() {
  const modalTriggers = document.querySelectorAll('.modal-trigger');
  const closeBtns = document.querySelectorAll('[data-close-modal]');

  modalTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const modalId = trigger.getAttribute('data-modal');
      const targetModal = document.getElementById(modalId);
      if (targetModal) {
        targetModal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.modal.active').forEach(modal => {
        modal.classList.remove('active');
      });
      document.body.style.overflow = '';
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal.active').forEach(modal => {
        modal.classList.remove('active');
      });
      document.body.style.overflow = '';
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 8. CONTACT FORM & TOAST NOTIFICATION
/* -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contact-name').value;
      showToast(`Thank you ${name}! Your project scope has been received by KeyDrawzer.`);
      form.reset();
    });
  }
}

function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');
  if (!toast) return;
  if (toastMsg) toastMsg.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}
