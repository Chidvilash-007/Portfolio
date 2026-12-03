'use strict';

const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(pointer: fine)');
const topbar = document.getElementById('topbar');
const nav = document.getElementById('siteNavigation');
const menuButton = document.getElementById('menuButton');
const progress = document.getElementById('scrollProgress');
const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.nav a')];

// Reveal elements as they enter the viewport; retain all content for reduced-motion users.
const revealItems = [...document.querySelectorAll('.reveal')];
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
  revealItems.forEach((element, index) => {
    element.style.setProperty('--delay', `${Math.min(index % 4, 3) * 60}ms`);
    revealObserver.observe(element);
  });
} else {
  revealItems.forEach((element) => element.classList.add('in-view'));
}

// Keep the header, reading progress, active section and education line in sync.
const timeline = document.querySelector('.timeline');
const timelineProgress = document.getElementById('timelineProgress');
let scrollScheduled = false;
function updateScrollState() {
  if (scrollScheduled) return;
  scrollScheduled = true;
  requestAnimationFrame(() => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0;
    progress.style.width = `${percent}%`;
    topbar.classList.toggle('scrolled', window.scrollY > 28);
    let active = 'home';
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.38) active = section.id;
    });
    navLinks.forEach((link) => {
      const selected = link.getAttribute('href') === `#${active}`;
      link.classList.toggle('active', selected);
      if (selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (timeline && timelineProgress) {
      const rect = timeline.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (window.innerHeight * 0.72 - rect.top) / Math.max(rect.height, 1)));
      timelineProgress.style.height = `${ratio * 100}%`;
    }
    scrollScheduled = false;
  });
}
window.addEventListener('scroll', updateScrollState, { passive: true });
window.addEventListener('resize', updateScrollState, { passive: true });
updateScrollState();

// Accessible small-screen navigation.
function closeMenu() {
  nav.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
}
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('is-open', isOpen);
});
navLinks.forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    document.getElementById('contact').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    window.setTimeout(() => document.getElementById('terminalCommand').focus(), reducedMotion.matches ? 0 : 500);
  }
});
document.addEventListener('click', (event) => {
  if (nav.classList.contains('is-open') && !nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
});

// Respect reduced motion before starting scripted animation loops.
const typeText = document.getElementById('typeText');
const phrases = ['Academic systems', 'Interactive tools', 'Connected ideas', 'Quantum circuits'];
let phraseIndex = 0;
if (!reducedMotion.matches) {
  window.setInterval(() => {
    phraseIndex = (phraseIndex + 1) % phrases.length;
    typeText.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
    typeText.textContent = phrases[phraseIndex];
  }, 2800);
}

// Desktop-only custom cursor, disabled for touch and reduced-motion preferences.
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
if (finePointer.matches && !reducedMotion.matches) {
  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  window.addEventListener('pointermove', (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  }, { passive: true });
  function moveRing() {
    ringX += (mouseX - ringX) * 0.17;
    ringY += (mouseY - ringY) * 0.17;
    cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(moveRing);
  }
  moveRing();
  document.querySelectorAll('a, button, input').forEach((element) => {
    element.addEventListener('pointerenter', () => cursorRing.classList.add('is-hovering'));
    element.addEventListener('pointerleave', () => cursorRing.classList.remove('is-hovering'));
  });
}

// Small orbital parallax and light-following project cards on fine pointers only.
if (finePointer.matches && !reducedMotion.matches) {
  const visual = document.getElementById('visualShell');
  const orbitArt = visual.querySelector('.orbit-art');
  visual.addEventListener('pointermove', (event) => {
    const rect = visual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    orbitArt.style.transform = `rotateY(${x * 7}deg) rotateX(${y * -7}deg)`;
  }, { passive: true });
  visual.addEventListener('pointerleave', () => { orbitArt.style.transform = ''; });
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1100px) rotateY(${x * 1.8}deg) rotateX(${y * -1.8}deg) translateY(-2px)`;
    }, { passive: true });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
  document.querySelectorAll('.magnetic').forEach((element) => {
    element.addEventListener('pointermove', (event) => {
      const rect = element.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      element.style.translate = `${x * 0.055}px ${y * 0.055}px`;
    }, { passive: true });
    element.addEventListener('pointerleave', () => { element.style.translate = ''; });
  });
}

// Project filter controls use both visual and accessible state.
const filterButtons = [...document.querySelectorAll('.filter-button')];
const projectCards = [...document.querySelectorAll('.project-card')];
filterButtons.forEach((button) => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  filterButtons.forEach((item) => {
    const active = item === button;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  projectCards.forEach((card) => {
    const categories = card.dataset.category.split(' ');
    const visible = filter === 'all' || categories.includes(filter);
    card.classList.toggle('is-hidden', !visible);
    card.setAttribute('aria-hidden', String(!visible));
  });
}));

// Light, pause-when-hidden particle field; no continuous animation for reduced motion.
const canvas = document.getElementById('particleCanvas');
const context = canvas.getContext('2d', { alpha: true });
let particles = [];
let canvasWidth = 0;
let canvasHeight = 0;
let frameId = 0;
function resizeCanvas() {
  const scale = Math.min(window.devicePixelRatio || 1, 1.5);
  canvasWidth = window.innerWidth;
  canvasHeight = window.innerHeight;
  canvas.width = Math.round(canvasWidth * scale);
  canvas.height = Math.round(canvasHeight * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  const count = reducedMotion.matches ? 32 : Math.min(72, Math.floor(canvasWidth / 18));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * canvasWidth,
    y: Math.random() * canvasHeight,
    radius: Math.random() * 1.2 + 0.25,
    speed: Math.random() * 0.15 + 0.025,
    drift: (Math.random() - 0.5) * 0.06,
    alpha: Math.random() * 0.3 + 0.08
  }));
  if (reducedMotion.matches) drawParticles(true);
}
function drawParticles(staticFrame = false) {
  context.clearRect(0, 0, canvasWidth, canvasHeight);
  particles.forEach((particle, index) => {
    if (!staticFrame) {
      particle.y -= particle.speed;
      particle.x += particle.drift;
      if (particle.y < -3) particle.y = canvasHeight + 3;
      if (particle.x < -3) particle.x = canvasWidth + 3;
      if (particle.x > canvasWidth + 3) particle.x = -3;
    }
    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fillStyle = index % 6 === 0 ? `rgba(145,233,240,${particle.alpha})` : `rgba(190,207,236,${particle.alpha})`;
    context.fill();
  });
  if (!staticFrame && !document.hidden && !reducedMotion.matches) frameId = requestAnimationFrame(() => drawParticles());
}
function startParticles() {
  cancelAnimationFrame(frameId);
  if (!reducedMotion.matches && !document.hidden) frameId = requestAnimationFrame(() => drawParticles());
  else drawParticles(true);
}
window.addEventListener('resize', resizeCanvas, { passive: true });
document.addEventListener('visibilitychange', startParticles);
reducedMotion.addEventListener?.('change', () => { resizeCanvas(); startParticles(); });
resizeCanvas();
startParticles();

// Small local terminal: fixed command responses only, inserted as text (never interpreted as HTML).
const terminalForm = document.getElementById('terminalForm');
const terminalCommand = document.getElementById('terminalCommand');
const terminalOutput = document.getElementById('terminalOutput');
const commandResponses = {
  help: 'Commands: about, projects, skills, profiles, certificate, contact, status, clear.',
  about: 'Chidvilash is a B.Tech CSE (Internet of Things) student at VIT Vellore, expected to graduate in 2028.',
  projects: 'ClassPulseAI · Orbit Academic Command Center · Top-Down Parser Lab · FoodExpress · IBM Quantum foundations.',
  skills: 'HTML · CSS · JavaScript · React · Java · Python · SQL · Qiskit · Computer Networks · IoT.',
  profiles: 'GitHub: github.com/Chidvilash-007 · LinkedIn: Chidvilash Gedela · LeetCode: chidvilash_007.',
  certificate: 'IBM Foundation of Quantum Technologies — see the credential in the Projects section.',
  contact: 'Email: gchidvilashnaidu@gmail.com',
  status: 'ONLINE — exploring, learning and building.'
};
function appendTerminalLine(text, className = '') {
  const line = document.createElement('p');
  if (className) line.className = className;
  line.textContent = text;
  terminalOutput.appendChild(line);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}
terminalForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const command = terminalCommand.value.trim().toLowerCase();
  if (!command) return;
  appendTerminalLine(`visitor@orbit:~$ ${command}`, 'terminal-green');
  if (command === 'clear') terminalOutput.replaceChildren();
  else appendTerminalLine(commandResponses[command] || `Command not found: ${command}. Type help.`);
  terminalCommand.value = '';
});

document.getElementById('currentYear').textContent = String(new Date().getFullYear());
