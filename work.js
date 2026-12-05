(() => {
  const grid = document.getElementById('vwGrid'), bar = document.getElementById('vwFilters'),
    more = document.getElementById('vwMore'), vp = document.getElementById('vp'), frame = document.getElementById('vpFrame');
  const PAGE = Infinity;
  let cat = 'All', shown = PAGE;

  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text || '' });

  function card(v) {
    const b = el('button', 'vc'); b.type = 'button';
    b.setAttribute('aria-label', 'Play ' + v.title);
    const shot = el('span', 'vc__shot'), img = el('img');
    img.loading = 'lazy'; img.alt = ''; img.referrerPolicy = 'no-referrer';
    const own = v.id in window.THUMBS;
    img.src = own ? `assets/thumbs/${v.id}.jpg` : `https://drive.google.com/thumbnail?id=${v.id}&sz=w640`;
    // our own thumbnails are all 4:5, so orientation comes from thumbs.js
    if (own) v.tall = !!window.THUMBS[v.id];
    img.onload = () => { if (!own) v.tall = img.naturalHeight > img.naturalWidth; };
    img.onerror = () => img.remove();
    shot.append(img, el('span', 'vc__play'));
    b.append(shot, el('span', 'vc__name', v.title), el('span', 'vc__cat', v.cats[0]));
    b.onclick = () => open(v);
    return b;
  }

  // deal cards across columns so the first videos sit along the top row
  const columns = () => Math.max(1, Math.min(4, Math.floor((grid.clientWidth + 16) / 276)));
  let cols = 0;

  function render() {
    if (!grid) return;
    const list = window.VIDEOS.filter(v => cat === 'All' || v.cats.includes(cat));
    cols = columns();
    const boxes = Array.from({ length: cols }, () => el('div', 'vw__col'));
    list.slice(0, shown).forEach((v, i) => boxes[i % cols].append(card(v)));
    grid.replaceChildren(...boxes);
    if (more) more.hidden = list.length <= shown;
    [...bar.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
  }

  function open(v) {
    document.getElementById('vpTitle').textContent = v.title;
    document.getElementById('vpOpen').href = `https://drive.google.com/file/d/${v.id}/view`;
    vp.classList.toggle('is-tall', !!v.tall);
    const f = el('iframe');
    f.src = `https://drive.google.com/file/d/${v.id}/preview`;
    f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true; f.title = v.title;
    frame.replaceChildren(f);
    vp.showModal();
  }

  if (bar) ['All', ...window.CATS.filter(c => window.VIDEOS.some(v => v.cats.includes(c)))].forEach(c => {
    const b = el('button', '', c); b.type = 'button'; b.dataset.cat = c;
    b.onclick = () => { cat = c; shown = PAGE; render(); };
    bar.append(b);
  });
  if (more) more.onclick = () => { shown += PAGE; render(); };
  document.getElementById('vpClose').onclick = () => vp.close();
  vp.addEventListener('click', e => { if (e.target === vp) vp.close(); });
  vp.addEventListener('close', () => frame.replaceChildren());
  const featured = e => {
    const c = e.target.closest('.project-card[data-video]');
    const v = c && window.VIDEOS.find(x => x.title === c.dataset.video);
    if (!v) return;
    e.preventDefault();
    const img = c.querySelector('img');
    v.tall = v.id in window.THUMBS ? !!window.THUMBS[v.id] : img.naturalHeight > img.naturalWidth;
    open(v);
  };
  document.addEventListener('click', featured);
  document.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') featured(e); });
  render();
  if (grid) addEventListener('resize', () => { if (columns() !== cols) render(); });
})();
