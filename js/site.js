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

  // quote form: sends to info@argusapex.ca via FormSubmit; falls back to the visitor's email app
  const form = document.getElementById('quote');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const note = document.getElementById('fnote');
      const btn = form.querySelector('button[type=submit]');
      const name = document.getElementById('f-name');
      const email = document.getElementById('f-email');
      if (!name.value.trim()) { note.className = 'fnote'; note.textContent = 'Add your name so we know who to reply to.'; name.focus(); return; }
      if (!/^\S+@\S+\.\S+$/.test(email.value)) { note.className = 'fnote'; note.textContent = 'Enter an email address like name@company.com.'; email.focus(); return; }
      const v = (id) => (document.getElementById(id) || {}).value || '';
      if (v('f-honey')) return;
      const subject = 'Website quote request - ' + (v('f-company').trim() || v('f-name').trim());
      const data = { name: v('f-name'), company: v('f-company'), email: v('f-email'), phone: v('f-phone'),
        industry: v('f-industry'), service: v('f-service'), message: v('f-msg'),
        _subject: subject, _replyto: v('f-email'), _template: 'table', _captcha: 'false' };
      btn.disabled = true; note.className = 'fnote'; note.textContent = 'Sending...';
      try {
        const r = await fetch('https://formsubmit.co/ajax/info@argusapex.ca', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) });
        const out = await r.json().catch(() => ({}));
        if (!r.ok || String(out.success) === 'false') throw new Error('send failed');
        form.reset();
        note.className = 'fnote ok';
        note.textContent = 'Thank you. Your request was sent and we will reply within one business day.';
      } catch (err) {
        const body = ['Name: ' + data.name, 'Company: ' + data.company, 'Email: ' + data.email, 'Phone: ' + data.phone,
          'Industry: ' + data.industry, 'Service: ' + data.service, '', 'Site details:', data.message].join('\n');
        note.className = 'fnote';
        note.innerHTML = 'We could not send that automatically. <a href="mailto:info@argusapex.ca?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body) + '">Click here to email it to us</a> or call 1-647-617-7277.';
      } finally { btn.disabled = false; }
    });
  }

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
}
