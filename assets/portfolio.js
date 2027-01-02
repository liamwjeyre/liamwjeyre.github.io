/* Lightweight progressive enhancement. The full site remains usable without JS. */
(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  const menu = document.querySelector('.mobile-menu');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = document.querySelector('.motion-control');
  let paused = false;
  const motionOff = () => paused || reduce.matches;
  const sections = ['top', 'stories', 'applied-ai', 'projects', 'playbook-feature', 'more-projects', 'experience', 'approach', 'contact']
    .map(id => document.getElementById(id)).filter(Boolean);
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"], .brand[href^="#"]'));
  const waveGroups = Array.from(document.querySelectorAll('.hero, .cta')).map(el => ({
    el, layers: Array.from(el.querySelectorAll('.wave'))
  }));
  let frame = 0;
  let actualHeader = header ? header.offsetHeight : 64;
  let activeSection = '';
  let lastViewportWidth = window.innerWidth;
  const syncHeader = () => {
    actualHeader = header ? header.offsetHeight : 64;
    document.documentElement.style.setProperty('--actual-header-height', actualHeader + 'px');
    schedule();
  };
  if (header && 'ResizeObserver' in window) {
    // Update only on a real difference to avoid resize feedback.
    new ResizeObserver(() => {
      if (header.offsetHeight !== actualHeader) syncHeader();
    }).observe(header);
  }
  function update() {
    frame = 0;
    const mark = actualHeader + Math.min(140, window.innerHeight * .2);
    let current = 'top';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= mark) current = section.id;
    }
    const contact = document.getElementById('contact');
    if (contact && contact.getBoundingClientRect().bottom <= window.innerHeight && contact.getBoundingClientRect().bottom > 0) current = 'contact';
    if (current === 'more-projects') current = 'projects';
    if (current === 'approach') current = 'experience';
    if (current !== activeSection) {
      activeSection = current;
      navLinks.forEach(link => {
        if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    const scale = window.innerWidth <= 700 ? .33 : 1;
    for (const group of waveGroups) {
      const rect = group.el.getBoundingClientRect();
      if (motionOff()) {
        group.layers.forEach(layer => { layer.style.transform = ''; });
      } else if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const shift = Math.max(-65, Math.min(65, -rect.top * .075)) * scale;
        group.layers.forEach((layer, i) => {
          layer.style.transform = 'translate3d(0,' + (shift * (i === 0 ? .55 : 1.1)).toFixed(2) + 'px,0)';
        });
      }
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', () => {
    if (window.innerWidth !== lastViewportWidth) {
      lastViewportWidth = window.innerWidth;
      if (menu && menu.open && window.innerWidth > 1220) menu.open = false;
    }
    syncHeader();
  }, {passive: true});
  if (menu) {
    menu.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link) return;
      menu.open = false;
      if (link.hash) requestAnimationFrame(() => {
        const target = document.getElementById(link.hash.slice(1));
        if (target) target.focus({preventScroll: true});
      });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
    document.addEventListener('pointerdown', event => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
  }
  const metrics = Array.from(document.querySelectorAll('[data-count]'));
  const figures = new Map(metrics.map(v => [v, v.querySelector('.figure-display').textContent]));
  const animations = new Set();
  const metricFrames = new Set();
  const finishMotion = () => {
    if (!motionOff()) { schedule(); return; }
    animations.forEach(animation => animation.cancel());
    animations.clear();
    metricFrames.forEach(id => cancelAnimationFrame(id));
    metricFrames.clear();
    figures.forEach((value, el) => { el.querySelector('.figure-display').textContent = value; });
    schedule();
  };
  if (reduce.addEventListener) reduce.addEventListener('change', finishMotion);
  function countOnce(el) {
    if (motionOff()) return;
    const display = el.querySelector('.figure-display');
    const final = figures.get(el);
    const target = Number(el.dataset.count);
    let start;
    let token;
    const tick = time => {
      metricFrames.delete(token);
      if (motionOff()) { display.textContent = final; return; }
      if (start === undefined) start = time;
      const progress = Math.min(1, (time - start) / 650);
      const n = Math.round(target * (1 - Math.pow(1 - progress, 3)));
      display.textContent = final.replace(/\d+/, String(n));
      if (progress < 1) {
        token = requestAnimationFrame(tick);
        metricFrames.add(token);
      } else display.textContent = final;
    };
    token = requestAnimationFrame(tick);
    metricFrames.add(token);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (motionOff()) continue;
        if (entry.target.hasAttribute('data-count')) countOnce(entry.target);
        else if (entry.target.animate) {
          // Starts from visible content, never hides it pending JavaScript.
          const animation = entry.target.animate([
            {opacity: .60, transform: 'translateY(12px)'},
            {opacity: 1, transform: 'translateY(0)'}
          ], {duration: 380, easing: 'ease-out'});
          animations.add(animation);
          animation.onfinish = () => animations.delete(animation);
        }
      }
    }, {threshold: .10, rootMargin: '0px 0px -24px 0px'});
    document.querySelectorAll('.section, #playbook-feature, .cta, .featured-projects .project, .career-timeline > .experience').forEach(el => observer.observe(el));
    metrics.forEach(el => observer.observe(el));
  }
  const copy = document.querySelector('.copy-email');
  const status = document.querySelector('.copy-status');
  const emailLink = document.querySelector('.contact-copy a[href^="mailto:"]');
  if (copy && status && emailLink) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      const email = emailLink.href.slice(7);
      status.textContent = '';
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(email);
        status.textContent = 'Copied';
      } catch {
        // Keep the address selectable even where clipboard permissions are denied.
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(emailLink);
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Email selected. Copy it using your browser.';
      }
    });
  }
  // A decorative sculpture floats and tilts visibly without intercepting scrolling.
  // Stop when off-screen, hidden, paused or reduced motion is requested.
  const scene = document.querySelector('.art-frame');
  const sculpture = document.querySelector('.network-sculpture');
  const orbit = document.querySelector('.orbit-outer');
  let artFrame = 0, visible = true, origin = 0;
  let px = 0, py = 0, mx = 0, my = 0;
  const resetArt = () => {
    if (artFrame) cancelAnimationFrame(artFrame);
    artFrame = 0;
    origin = 0;
    mx = my = px = py = 0;
    if (sculpture) sculpture.style.transform = '';
    if (orbit) orbit.style.transform = '';
  };
  const artTick = now => {
    artFrame = 0;
    if (motionOff() || !visible || document.hidden) { resetArt(); return; }
    if (!origin) origin = now;
    const t = (now - origin) / 1000;
    const strength = window.innerWidth <= 700 ? .75 : 1;
    mx += (px - mx) * .035;
    my += (py - my) * .035;
    // The original drift was too small to notice on phones. Give the
    // sculpture a recognisable three-axis sway and the orbit a moving node.
    const x = (Math.sin(t * .85) * 15 + mx * 9) * strength;
    const y = (Math.sin(t * 1.12) * 23 + my * 8) * strength;
    const pitch = (Math.sin(t * .90) * 15 - my * 5) * strength;
    const yaw = (Math.sin(t * .78) * 34 + mx * 9) * strength;
    const roll = Math.sin(t * .95) * 19 * strength;
    const size = 1 + Math.sin(t * 1.05) * .045 * strength;
    sculpture.style.transform = 'perspective(850px) translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) rotateX(' + pitch.toFixed(2) + 'deg) rotateY(' + yaw.toFixed(2) + 'deg) rotateZ(' + roll.toFixed(2) + 'deg) scale(' + size.toFixed(4) + ')';
    if (orbit) orbit.style.transform = 'rotate(' + ((t * 29) % 360).toFixed(2) + 'deg) scale(' + (1 + Math.sin(t * .74) * .045 * strength).toFixed(4) + ')';
    artFrame = requestAnimationFrame(artTick);
  };
  const syncArt = () => {
    if (!scene || !sculpture) return;
    if (motionOff() || !visible || document.hidden) resetArt();
    else if (!artFrame) artFrame = requestAnimationFrame(artTick);
  };
  if (scene && sculpture) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        syncArt();
      }).observe(scene);
    }
    scene.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch' || motionOff()) return;
      const rect = scene.getBoundingClientRect();
      px = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
      py = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
    }, {passive:true});
    scene.addEventListener('pointerleave', () => { px = py = 0; });
    document.addEventListener('visibilitychange', syncArt);
    if (motionButton) {
      const updateControl = () => {
        document.documentElement.classList.toggle('motion-paused', paused);
        motionButton.hidden = reduce.matches;
        motionButton.setAttribute('aria-pressed', String(paused));
        motionButton.textContent = paused ? 'Resume motion' : 'Pause motion';
      };
      motionButton.addEventListener('click', () => {
        paused = !paused;
        updateControl();
        finishMotion();
        syncArt();
      });
      if (reduce.addEventListener) reduce.addEventListener('change', () => { updateControl(); syncArt(); });
      updateControl();
    }
    syncArt();
  }
  syncHeader();
})();
