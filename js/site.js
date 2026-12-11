{
  // mobile menu
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('nav.main');
  if (menu && nav) {
    menu.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.textContent = open ? 'CLOSE' : 'MENU';
    });
  }

  // visual / thermal scan demo
  const svg = document.querySelector('svg.facade');
  const range = document.getElementById('split');
  if (svg && range) {
    const clip = svg.querySelector('#cliprect');
    const line = svg.querySelector('#divider');
    const knob = svg.querySelector('#knob');
    const W = 800;
    const setSplit = (pct) => {
      const x = Math.max(0, Math.min(W, W * pct / 100));
      clip.setAttribute('x', x);
      clip.setAttribute('width', W - x);
      line.setAttribute('x1', x); line.setAttribute('x2', x);
      knob.setAttribute('transform', 'translate(' + x + ',240)');
    };
    range.addEventListener('input', () => setSplit(+range.value));
    let dragging = false;
    const fromPointer = (e) => {
      const r = svg.getBoundingClientRect();
      const pct = ((e.clientX - r.left) / r.width) * 100;
      range.value = Math.round(Math.max(0, Math.min(100, pct)));
      setSplit(+range.value);
    };
    svg.addEventListener('pointerdown', (e) => { dragging = true; svg.setPointerCapture(e.pointerId); fromPointer(e); });
    svg.addEventListener('pointermove', (e) => { if (dragging) fromPointer(e); });
    svg.addEventListener('pointerup', () => { dragging = false; });
    svg.addEventListener('pointercancel', () => { dragging = false; });
    setSplit(+range.value);
  }

  // copy buttons
  document.querySelectorAll('.copyb').forEach((b) => {
    b.addEventListener('click', () => {
      const el = document.getElementById(b.dataset.copy);
      const reset = () => setTimeout(() => { b.textContent = 'Copy'; }, 1600);
      const fallback = () => {
        const r = document.createRange(); r.selectNodeContents(el);
        const s = getSelection(); s.removeAllRanges(); s.addRange(r);
        b.textContent = 'Selected'; reset();
      };
      try { navigator.clipboard.writeText(el.textContent).then(() => { b.textContent = 'Copied'; reset(); }, fallback); }
      catch (e) { fallback(); }
    });
  });

  // quote form: opens the visitor's email app addressed to info@
  const form = document.getElementById('quote');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const note = document.getElementById('fnote');
      const name = document.getElementById('f-name');
      const email = document.getElementById('f-email');
      if (!name.value.trim()) { note.className = 'fnote'; note.textContent = 'Add your name so we know who to reply to.'; name.focus(); return; }
      if (!/^\S+@\S+\.\S+$/.test(email.value)) { note.className = 'fnote'; note.textContent = 'Enter an email address like name@company.com.'; email.focus(); return; }
      const v = (id) => (document.getElementById(id) || {}).value || '';
      const subject = 'Quote request - ' + (v('f-company').trim() || v('f-name').trim());
      const body = ['Name: ' + v('f-name'), 'Company: ' + v('f-company'), 'Email: ' + v('f-email'), 'Phone: ' + v('f-phone'),
        'Industry: ' + v('f-industry'), 'Service: ' + v('f-service'), '', 'Site details:', v('f-msg')].join('\n');
      window.location.href = 'mailto:info@argusapex.ca?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      note.className = 'fnote ok';
      note.textContent = 'Your email app is opening with your request. Just press Send. If nothing opens, email info@argusapex.ca.';
    });
  }

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
}
