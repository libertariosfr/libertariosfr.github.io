// Fotos da aba História: troca [foto: arquivo.jpg | legenda] pela imagem e monta a galeria do fim.
(function () {
  const PASTA = 'historia/', MARCA = /\[foto:\s*([\w.-]+\.(?:jpe?g|png|webp))\s*(?:\|\s*([^\]]*))?\]/gi;

  function ampliar(src, legenda) {
    const d = document.createElement('dialog'); d.className = 'hzoom'; d.setAttribute('aria-label', legenda || 'Foto');
    const img = new Image(); img.src = src; img.alt = legenda;
    const p = document.createElement('p'); p.textContent = legenda;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Fechar';
    b.onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); }; d.onclose = () => d.remove();
    d.append(img, p, b); document.body.append(d); d.showModal();
  }

  function foto(arquivo, legenda, clicavel) {
    const f = document.createElement('figure'), img = new Image(), c = document.createElement('figcaption');
    legenda = (legenda || '').trim(); f.className = 'hfoto';
    img.loading = 'lazy'; img.src = PASTA + arquivo; img.alt = legenda; img.onerror = () => f.remove();
    img.onload = () => { f.style.flexGrow = (img.naturalWidth / img.naturalHeight).toFixed(3); }; // lado a lado, com a mesma altura
    c.textContent = legenda;
    if (clicavel) {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Ampliar foto: ' + legenda);
      b.onclick = () => ampliar(img.src, legenda); b.append(img); f.append(b);
    } else f.append(img);
    if (legenda) f.append(c);
    return f;
  }

  function capitulos(lista) {
    lista.querySelectorAll('p').forEach(p => {
      const texto = p.textContent, achadas = [...texto.matchAll(MARCA)];
      if (!achadas.length) return;
      p.textContent = texto.replace(MARCA, '').trim();
      const g = document.createElement('div'); g.className = 'hfotos';
      achadas.forEach(m => g.append(foto(m[1], m[2], !p.closest('button'))));
      p.after(g);
    });
  }

  function galeria(lista) {
    const fotos = (window.TIME && TIME.galeria) || [], credito = window.TIME && TIME.creditoHistoria;
    if (fotos.length) {
      const s = document.createElement('div'), h = document.createElement('h2'), g = document.createElement('div');
      s.className = 'hgal'; h.className = 'd'; h.textContent = 'O time em fotos'; g.className = 'grade';
      fotos.forEach(f => g.append(foto(f[0], f[1], true))); s.append(h, g); lista.parentNode.append(s);
    }
    if (credito) { const p = document.createElement('p'); p.className = 'hcred'; p.textContent = credito; lista.parentNode.append(p); }
  }

  (function iniciar() {
    const lista = document.querySelector('#hist');
    if (!lista) return setTimeout(iniciar, 100);
    new MutationObserver(() => capitulos(lista)).observe(lista, { childList: true });
    capitulos(lista); galeria(lista);
  })();
})();
