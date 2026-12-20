(() => {
  'use strict';
  document.body.classList.add('enhanced');
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#site-nav');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.mast')) setMenu(false);
  });
  const legacy = {journals:'publications.html#journals', conferences:'publications.html#conferences', projects:'research.html#projects', experience:'cv.html#cv-education', awards:'achievements.html#awards'};
  if (document.body.classList.contains('index') && Object.hasOwn(legacy,location.hash.slice(1)))
    location.replace(legacy[location.hash.slice(1)]);
  document.querySelectorAll('[data-slider]').forEach(slider => {
    const items = [...slider.querySelectorAll('[data-slide]')];
    let index = 0;
    function show(n) {
      index = (n + items.length) % items.length;
      items.forEach((el,i) => el.hidden = i !== index);
      slider.querySelector('.position').textContent = [index+1,items.length].map(v => String(v).padStart(2,'0')).join(' / ');
    }
    slider.querySelectorAll('[data-step]').forEach(b => b.onclick = () => show(index + Number(b.dataset.step)));
    show(0);
  });
  const citeDialog = document.getElementById('cite-dialog');
  if (citeDialog) {
    const entry = citeDialog.querySelector('textarea');
    const state = citeDialog.querySelector('[role="status"]');
    document.querySelectorAll('.bib').forEach(button => {
      button.onclick = () => {
        const bib = button.nextElementSibling.content.textContent.trim();
        if (!citeDialog.showModal) return window.prompt('BibTeX citation',bib);
        entry.value = bib;
        state.textContent = '';
        citeDialog.showModal();
        citeDialog.querySelector('.button').focus();
      };
    });
    citeDialog.querySelector('.button').onclick = async () => {
      try {
        await navigator.clipboard.writeText(entry.value);
        state.textContent = 'Copied to clipboard';
      } catch {
        entry.focus();
        entry.select();
        state.textContent = 'Selected. Use Copy on your device.';
      }
    };
    citeDialog.querySelector('.zoom-close').onclick = () => citeDialog.close();
    citeDialog.onclick = e => { if (e.target === citeDialog) citeDialog.close(); };
  }
  const dialog = document.getElementById('figure-zoom');
  if (dialog && typeof dialog.showModal === 'function') {
    document.querySelectorAll('.expand').forEach(link => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const original = link.querySelector('img');
        dialog.querySelector('strong').textContent = link.nextElementSibling.textContent;
        dialog.querySelector('a').href = link.href;
        const image = dialog.querySelector('img');
        image.src = original.src;
        image.alt = original.alt;
        dialog.showModal();
        dialog.querySelector('button').focus();
      });
    });
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  }
  const experiment = document.querySelector('.experiment');
  if (experiment) {
    const tables = experiment.querySelectorAll('tbody');
    const choice = document.querySelector('#count');
    const buttons = experiment.querySelectorAll('[data-object]');
    const result = experiment.querySelector('.readings');
    const names = ['Real images only','ImageReward · High quality','GMM-GIQA · High quality','ImageReward · Low quality','GMM-GIQA · Low quality'];
    let category = 0;
    // Use the accessible tables below the plot as the sole source of treatment means.
    function refresh() {
      const row = tables[category].rows[choice.selectedIndex];
      const values = [category ? 73.7 : 60.3, ...Array.from(row.querySelectorAll('td'), cell => parseFloat(cell.textContent))];
      result.replaceChildren(...values.map((v,i) => {
        const bar = document.createElement('div');
        bar.className = 'bar ' + (i === 0 ? 'base' : i > 2 ? 'low' : 'high');
        const name = document.createElement('span');
        name.textContent = names[i];
        const track = document.createElement('div');
        track.className = 'track';
        const fill = document.createElement('i');
        fill.style.width = v + '%';
        track.append(fill);
        const value = document.createElement('strong');
        value.textContent = v.toFixed(1) + '%';
        bar.append(name,track,value);
        return bar;
      }));
    }
    buttons.forEach(button => button.onclick = () => {
      category = Number(button.dataset.object);
      buttons.forEach(b => b.setAttribute('aria-pressed',String(b === button)));
      refresh();
    });
    choice.onchange = refresh;
    refresh();
  }
})();
