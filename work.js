(() => {
  const grid = document.getElementById('vwGrid'), bar = document.getElementById('vwFilters'),
    more = document.getElementById('vwMore'), vp = document.getElementById('vp'), frame = document.getElementById('vpFrame');
  const PAGE = Number(grid.dataset.limit) || Infinity;
  let cat = 'All', shown = PAGE;

  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text || '' });

  function card(v) {
    const b = el('button', 'vc'); b.type = 'button';
    b.setAttribute('aria-label', 'Play ' + v.title);
    const shot = el('span', 'vc__shot'), img = el('img');
    img.loading = 'lazy'; img.alt = ''; img.referrerPolicy = 'no-referrer';
    img.src = `https://drive.google.com/thumbnail?id=${v.id}&sz=w640`;
    img.onload = () => { v.tall = img.naturalHeight > img.naturalWidth; };
    img.onerror = () => img.remove();
    shot.append(img, el('span', 'vc__play'));
    b.append(shot, el('span', 'vc__name', v.title), el('span', 'vc__cat', v.cats[0]));
    b.onclick = () => open(v);
    return b;
  }

  function render() {
    const list = window.VIDEOS.filter(v => cat === 'All' || v.cats.includes(cat));
    grid.replaceChildren(...list.slice(0, shown).map(card));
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

  ['All', ...window.CATS.filter(c => window.VIDEOS.some(v => v.cats.includes(c)))].forEach(c => {
    const b = el('button', '', c); b.type = 'button'; b.dataset.cat = c;
    b.onclick = () => { cat = c; shown = PAGE; render(); };
    bar.append(b);
  });
  if (more) more.onclick = () => { shown += PAGE; render(); };
  document.getElementById('vpClose').onclick = () => vp.close();
  vp.addEventListener('click', e => { if (e.target === vp) vp.close(); });
  vp.addEventListener('close', () => frame.replaceChildren());
  render();
})();
