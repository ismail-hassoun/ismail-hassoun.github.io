(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* ---------- What each layer shows ---------- */
  // text: what I did there, for a technical reader.
  const LAYERS = [
    { id: 'app', name: 'Applications',
      text: 'I have worked on CNN inference for embedded accelerators and on a signal processing pipeline for a radio telescope. Workloads like these decide what is worth accelerating in the layers below.',
      work: ['mcu', 'zynq'],
      eth: ['Machine Learning on Microcontrollers', 'Image Analysis and Computer Vision'],
      epfl: ['Fundamentals of Machine Learning', 'Data Science for Engineers', 'Signal Processing'] },
    { id: 'comp', name: 'Compilers',
      text: 'I built a compiler in OCaml that lowers to LLVM IR and x86 assembly, and studied how high-level synthesis schedules and pipelines C loops into hardware.',
      work: ['compiler', 'hls'],
      eth: ['Compiler Design', 'Advanced Compiler Design and Construction (spring 2027)'],
      epfl: ['Project Oriented Programming'] },
    { id: 'os', name: 'Operating system',
      text: 'My research is here: physical memory management in Linux, mainly the buddy allocator and compaction, and which parts of it can be offloaded to near-memory cores.',
      work: ['thesis', 'semester'],
      eth: ['Embedded Systems', 'Advanced Operating Systems (spring 2027)'], epfl: [] },
    { id: 'isa', name: 'Instruction set', note: 'software meets hardware',
      text: 'The backend of my compiler generates x86 assembly from LLVM IR, including register allocation. Everything above this layer is software, and everything below it is hardware.',
      work: ['compiler'],
      eth: ['Compiler Design', 'Computer Architecture'],
      epfl: ['Microcontrollers and Digital Systems', 'Microprogrammed Embedded Systems'] },
    { id: 'arch', name: 'Architecture',
      text: 'I have measured CNN accelerators against the CPUs next to them, partitioned workloads between ARM cores and an FPGA, and evaluated near-memory cores as an offload target for memory compaction.',
      work: ['mcu', 'zynq', 'thesis', 'semester'],
      eth: ['Computer Architecture', 'SoC for Data Analytics and Machine Learning', 'Design of Parallel and High-Performance Computing'],
      epfl: ['Lab on Hardware-Software Digital Systems Codesign'] },
    { id: 'logic', name: 'Digital logic',
      text: 'I designed a VGA controller in VHDL, accelerated kernels on an FPGA with HLS, and analyzed what keeps pipelined loops from reaching an initiation interval of 1.',
      work: ['vga', 'hls', 'zynq'],
      eth: ['Synthesis of Digital Circuits'],
      epfl: ['Digital Systems Design', 'Logic Systems'] },
    { id: 'circ', name: 'Circuits',
      text: 'I know this layer from my courses on digital and analog IC design, including full-custom digital circuits.',
      work: [],
      eth: ['VLSI 3: Full-Custom Digital Circuit Design'],
      epfl: ['Digital IC Design', 'Analog IC Design', 'Electronics I and II'] },
    { id: 'mem', name: 'Memory', note: 'runs through every layer',
      text: 'My research starts here. In data-intensive work, moving data often costs more time and energy than computing on it, which is the case for processing near memory.',
      work: ['thesis', 'semester'],
      eth: ['Computer Architecture', 'Design of Parallel and High-Performance Computing'], epfl: [] },
  ];
  const HOME = {
    name: 'Across the layers',
    html: `<p>These layers are often designed separately, and each one ends up working around the others. I like the problems that cross them.</p>
      <p>Memory is the part I know best. It isn't a layer of its own: it runs through all of them.</p>`,
    work: ['thesis', 'semester', 'zynq', 'compiler'],
    near: ['comp', 'os', 'isa', 'arch', 'mem'],
  };
  const PLATES = LAYERS.filter(l => l.id !== 'mem');

  /* ---------- Small stack on each card ---------- */
  for (const card of $$('.card[data-layers]')) {
    const used = card.dataset.layers.split(' ');
    const names = LAYERS.filter(l => used.includes(l.id)).map(l => `<a href="#stack" data-layer="${l.id}" title="See this layer">${l.name}</a>`);
    const plates = PLATES.map((l, i) => {
      const y = 11 + i * 8;
      return `<polygon ${l.id === 'isa' ? 'data-isa' : ''} class="${used.includes(l.id) ? 'on' : ''}" style="--c:var(--${l.id})" points="36,${y - 10} 70,${y} 36,${y + 10} 2,${y}"/>`;
    }).reverse().join('');
    const mem = used.includes('mem') ? '<polygon class="on" style="--c:var(--mem)" points="31,7 36,5.5 41,7 41,69 36,71 31,69"/>' : '';
    card.insertAdjacentHTML('afterbegin', `<p class="where"><svg class="mini" viewBox="0 0 72 72" aria-hidden="true">${plates}${mem}</svg><span>${names.join(' ')}</span></p>`);
  }

  /* ---------- The big stack ---------- */
  const svg = $('#plates'), labels = $('#labels'), panel = $('#panel');
  const CX = 200, HW = 184, HH = 58, GAP = 66, TOP = 82, THICK = 9, H = 564;
  const spot = (u, v, y) => [CX + (u - v) * HW / 100, y - HH + (u + v) * HH / 100];
  const poly = (cls, pts) => `<polygon class="${cls}" points="${pts.map(p => p.map(n => n.toFixed(1)).join()).join(' ')}"/>`;
  const box = (x, y, w, h, solid) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2"${solid ? ' class="solid"' : ''}/>`;
  const dot = ([x, y], r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" class="solid"/><circle cx="${x}" cy="${y}" r="${r}"/>`;
  // Flat drawings, 100 by 100. The matrix below tilts them onto the plates.
  const ART = {
    app: box(10, 12, 48, 42) + '<path d="M10 22h48M18 31h20M18 38h30M18 45h14"/>' + box(66, 12, 24, 18, 1) + box(66, 36, 24, 22) + box(10, 62, 24, 26, 1) + box(41, 62, 24, 26),
    comp: '<path d="M48 14L26 36M48 14L70 36M26 36L14 62M26 36L38 62M70 36L58 62M70 36L84 58M38 62L48 86M58 62L48 86"/>' + [[48, 14], [26, 36], [70, 36], [14, 62], [38, 62], [58, 62], [84, 58], [48, 86]].map(p => dot(p, 5.5)).join(''),
    os: [12, 31, 50, 69].map((y, r) => [[10, 26], [40, 12], [56, 34]].map(([x, w], i) => box(r % 2 ? 100 - x - w : x, y, w, 13, (i + r) % 3 === 0)).join('')).join(''),
    isa: [14, 33, 52, 71].map((y, r) => [[10, 20, 14, 10, 26], [10, 34, 10, 26], [10, 14, 14, 14, 28], [10, 48, 22]][r].reduce((a, w, i) => i ? { x: a.x + w, s: a.s + box(a.x, y, w - 2, 12, i === 1) } : { x: w, s: '' }, 0).s).join(''),
    arch: [[10, 10], [37, 10], [10, 37], [37, 37]].map(([x, y]) => box(x, y, 23, 23) + box(x + 5, y + 5, 8, 8, 1)).join('') + box(67, 10, 22, 50, 1) + box(10, 68, 54, 20) + '<path d="M28 68v20M46 68v20"/>',
    logic: '<path d="M8 20h16M8 32h16M24 14h10a12 12 0 0 1 0 24H24zM46 26h14M60 18h20v26H60zM60 36l6-4-6-4M80 26h12M8 60h14M8 72h14M22 54h10a12 12 0 0 1 0 24H22zM44 66h10v-8h8M62 50h16v24H62zM62 70l6-4-6-4"/>' + [[8, 20], [8, 32], [92, 26], [8, 60], [8, 72]].map(p => dot(p)).join(''),
    circ: box(10, 14, 60, 16, 1) + box(10, 44, 60, 16, 1) + box(10, 74, 50, 14, 1) + '<path d="M20 8v84M34 8v84M48 8v56M62 8v28"/>' + [[27, 22], [55, 22], [41, 52], [27, 52], [41, 81]].map(p => dot(p, 2.6)).join('') + '<path d="M76 10v40h16M84 10v30h8"/>',
  };
  const centers = PLATES.map((_, i) => TOP + i * GAP);
  const [A, B] = [75, 91]; // footprint of the memory column on each plate
  const column = (y1, y2, cap) => {
    const p = (u, v, y) => spot(u, v, y);
    return `<g class="column" data-id="mem">${poly('left', [p(A, B, y2), p(B, B, y2), p(B, B, y1), p(A, B, y1)])}${poly('right', [p(B, A, y2), p(B, B, y2), p(B, B, y1), p(B, A, y1)])}${cap ? poly('top', [p(A, A, y2), p(B, A, y2), p(B, B, y2), p(A, B, y2)]) : ''}</g>`;
  };
  let html = column(centers.at(-1) + 34, centers.at(-1) + THICK);
  for (let i = PLATES.length - 1; i >= 0; i--) {
    const l = PLATES[i], y = centers[i], t = l.id === 'isa' ? 5 : THICK, b = y + t;
    html += `<g class="plate" data-id="${l.id}" style="--c:var(--${l.id})">
      ${poly('left', [[CX - HW, y], [CX, y + HH], [CX, b + HH], [CX - HW, b]])}${poly('right', [[CX + HW, y], [CX, y + HH], [CX, b + HH], [CX + HW, b]])}
      ${poly('top', [[CX, y - HH], [CX + HW, y], [CX, y + HH], [CX - HW, y]])}
      <g class="art" transform="matrix(${HW / 100} ${HH / 100} ${-HW / 100} ${HH / 100} ${CX} ${y - HH})">${ART[l.id]}</g></g>`;
    html += column(y, i ? centers[i - 1] + THICK : y - 30, !i);
  }
  svg.innerHTML = html;
  labels.innerHTML = LAYERS.map((l, i) => `<button type="button" class="${l.id}" data-id="${l.id}" aria-pressed="false" ${l.id === 'mem' ? '' : `style="top:${centers[i] / H * 100}%"`}>${l.name}${l.note ? `<small>${l.note}</small>` : ''}</button>`).join('');

  const parts = $$('#explore [data-id]'), buttons = [...labels.children];
  const list = items => `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`;
  let picked = null;

  // Light the picked layer, or every layer of the project whose link is pointed at.
  function paint(project) {
    for (const p of parts) {
      const id = p.dataset.id;
      p.classList.toggle('on', project ? project.includes(id) : id === picked);
      p.classList.toggle('near', !project && !picked && HOME.near.includes(id));
    }
  }
  function show(id) {
    picked = id;
    const l = LAYERS.find(x => x.id === id);
    paint();
    for (const b of buttons) b.setAttribute('aria-pressed', b.dataset.id === id);
    panel.style.setProperty('--c', id === 'isa' ? 'var(--muted)' : l ? `var(--${id})` : 'var(--ink)');
    const work = (title, ids) => ids.length ? `<h4>${title}</h4>${list(ids.map(w => `<a href="#${w}">${$(`#${w} h3`).textContent}</a>`))}` : '';
    if (!l) { panel.innerHTML = `<h3>${HOME.name}</h3>${HOME.html}${work('Work that does this', HOME.work)}`; return; }
    const school = (name, courses) => courses.length ? `<div class="school"><span>${name}</span>${list(courses)}</div>` : '';
    panel.innerHTML = `<h3>${l.name}</h3><p>${l.text}</p>` +
      work('Work', l.work) +
      `<h4>Courses</h4>${school('ETH', l.eth)}${school('EPFL', l.epfl)}`;
  }
  const pick = e => { const t = e.target.closest('[data-id]'); if (t) show(t.dataset.id === picked ? null : t.dataset.id); };
  const hover = e => { const t = e.target.closest?.('[data-id]'); for (const p of parts) p.classList.toggle('hover', e.type === 'pointerover' && e.pointerType === 'mouse' && p.dataset.id === t?.dataset.id); };
  for (const el of [svg, labels]) {
    el.addEventListener('click', pick);
    el.addEventListener('pointerover', hover);
    el.addEventListener('pointerleave', hover);
  }
  labels.addEventListener('keydown', e => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      const next = buttons[(buttons.indexOf(document.activeElement) + step + buttons.length) % buttons.length];
      next.focus(); show(next.dataset.id);
    } else if (e.key === 'Escape') show(null);
  });
  const trace = e => {
    const a = e.target.closest('a');
    if (a && (e.type === 'focusin' ? a.matches(':focus-visible') : e.pointerType === 'mouse')) paint($(a.hash).dataset.layers.split(' '));
  };
  for (const type of ['pointerover', 'focusin']) panel.addEventListener(type, trace);
  for (const type of ['pointerout', 'focusout']) panel.addEventListener(type, () => paint());
  // Layer names on the cards lead back up to that layer.
  for (const a of $$('.where a')) a.addEventListener('click', () => show(a.dataset.layer));
  $('#explore').hidden = false;
  show(null);

  // The stack opens once, when it first comes into view.
  if (!calm && svg.animate) {
    const cols = svg.querySelectorAll('.column'), plates = [...svg.querySelectorAll('.plate')].reverse();
    const ease = 'cubic-bezier(.2, .8, .2, 1)';
    const runs = [
      ...plates.map((p, i) => p.animate([{ transform: `translateY(${(3 - i) * GAP * .74}px)` }, { transform: 'none' }], { duration: 950, easing: ease, fill: 'backwards' })),
      ...[...cols].map(c => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay: 750, fill: 'backwards' })),
    ];
    runs.forEach(r => r.pause());
    new IntersectionObserver((seen, io) => { if (seen.some(s => s.isIntersecting)) { runs.forEach(r => r.play()); io.disconnect(); } }, { threshold: .25 }).observe(svg);
  }

  /* ---------- Top bar ---------- */
  const nav = $('#nav'), menu = $('#menu'), theme = $('#theme');
  const links = [...nav.children];
  const toggleMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.hidden = theme.hidden = false;
  menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', () => toggleMenu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggleMenu(false); menu.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.bar')) toggleMenu(false); });

  const sections = links.map(a => $(a.hash));
  let queued = false;
  const spy = () => {
    queued = false;
    const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const now = end ? sections.length - 1 : sections.findLastIndex(s => s.getBoundingClientRect().top < innerHeight * .35);
    links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(spy); } }, { passive: true });
  spy();

  // Keep the browser's own bar the same color as the page.
  const tint = () => { const t = document.documentElement.dataset.theme; if (t) $$('meta[name="theme-color"]').forEach(m => { m.content = t === 'dark' ? '#121722' : '#e8ecf2'; }); };
  tint();
  theme.addEventListener('click', () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const set = () => { root.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch {} tint(); };
    document.startViewTransition && !calm ? document.startViewTransition(set) : set();
  });

  /* ---------- Copy the email address ---------- */
  const copy = $('#copy');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('.mail a').textContent); copy.textContent = 'Copied'; }
      catch { copy.textContent = 'Could not copy'; }
      setTimeout(() => { copy.textContent = 'Copy'; }, 2000);
    });
  }
})();
