// =====================================================================
//  TIME.JS — tudo o que é do Libertários. O resto do site vem do motor.
// =====================================================================
window.TIME = {

  // Link do servidor (Apps Script > Implantar > Gerenciar implantações > URL do App da Web, termina em /exec)
  api: 'https://script.google.com/macros/s/AKfycbydVKrzsik-0dPv6MRL0bWgMzOjuD-SRZnYFEUkPBPWD-LRWYRcflHlJEfEkuPst1FM/exec',

  nome: 'Libertários F.R.',
  apelido: 'Libertários',
  artigo: 'o',
  subtitulo: 'Futebol e Resistência',
  chave: 'libertarios',

  // ---------- DESIGN: preto e vermelho, como a camisa ----------
  cores: {
    principal: '#d81414',
    sobrePrincipal: '#fff',
    destaque: ['#c01010', '#ff5446'],
    escura: '#0f0c0c',
    sobreEscura: '#fff',
    apoio: ['#85580a', '#ffc83d'],     // ações sociais e contorno de foco
    entradas: ['#2b2525', '#e9e1dc'],  // gráfico de finanças: entradas
    saidas: ['#d81414', '#ff5446'],    // gráfico de finanças: saídas
    fundo: ['#ffffff', '#141010'],
    papel: ['#f4f0ee', '#1f1919']
  },
  fontes: { titulo: 'Protest Strike', texto: 'Archivo', maiusculas: true },

  escudo: 'escudo.png',

  textos: {
    social: 'Futebol e resistência também fora de campo. Aqui ficam as ações que vêm por aí e as que já fizemos.'
  },

  // ---------- ABA HISTÓRIA ----------
  // Foto em um capítulo: no texto dele (Área do time), escreva   [foto: nome.jpg | legenda]
  // e suba o arquivo nome.jpg na pasta historia/ do site.
  // Galeria no fim da aba: uma linha por foto da pasta historia/.
  galeria: [
    ['amigos.jpg', 'Fim de jogo, com o uniforme atual'],
    ['grito.jpg', 'O grito do time antes da partida'],
    ['abraco.jpg', 'Abraço à beira do campo'],
    ['bandeira.jpg', 'A bandeira vai a todos os jogos'],
    ['punho.jpg', 'O punho cerrado no peito da camisa']
  ],
  creditoHistoria: 'História e fotos: fotorreportagem “Futebol e política se discutem, sim!”, de Pedro Bento de Novaes Neto, Senac São Miguel Paulista, 2025.',

  // Ajustes de design só deste time
  css: `
/* cabeçalho preto liso, alinhado com o conteúdo */
.top,.tabs,footer{padding-inline:max(5vw,16px,calc((100% - 1240px)/2))}
.top{background:var(--blk);padding-block:22px}
.top .btn.ghost{background:var(--blk);border-color:#ffffff8c}
.top .btn.ghost:hover{border-color:#fff}
.brand{gap:18px}
.brand .logo{filter:none;width:84px;height:84px;object-fit:contain}
.name{font-size:clamp(28px,4vw,46px);letter-spacing:.01em}
.brand small{font-size:16px;margin-top:4px;opacity:.8}
.tabs{background:var(--red)}
.tabs button{padding-inline:0;margin-right:28px}
.tabs button:hover{background:none;border-color:#ffffff80}
.tabs button[aria-current=page]{border-color:#fff}
/* próximo jogo */
.next{background:var(--paper);border:0}
.nx-date:not(:has(span)){display:none}
.next .wrap:has(.nx-date:not(:has(span))){grid-template-columns:minmax(0,1fr)}
/* fotos da história */
.tl{max-width:none}
.tl li{grid-template-columns:170px minmax(0,1fr)}
.tl .yr{font-size:42px}
.hfotos{display:flex;align-items:flex-start;gap:16px;margin-top:16px;max-width:880px}
.hfoto{margin:0;min-width:0}
.hfotos .hfoto{flex:1 1 0}
.hfoto button{all:unset;display:block;width:100%;cursor:zoom-in}
.hfoto button:focus-visible{outline:3px solid var(--blue);outline-offset:3px}
.hfoto img{display:block;width:100%;border-radius:8px;object-fit:cover}
.hfoto figcaption{font-size:14px;color:var(--muted);margin-top:6px}
.hgal{margin-top:48px}
.hgal .grade{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:18px 16px;margin-top:20px}
.hgal .hfoto{grid-column:span 2}.hgal .hfoto:nth-child(-n+2){grid-column:span 3}
.hgal .hfoto img{aspect-ratio:4/3;object-position:50% 35%}
.hgal .hfoto:nth-child(-n+2) img{aspect-ratio:3/2}
.hcred{font-size:14px;color:var(--muted);margin:28px 0 0;max-width:75ch}
.hzoom{border:0;padding:0;background:none;max-width:min(96vw,1264px);max-height:94vh;color:#fff}
.hzoom::backdrop{background:#000000d9}
.hzoom img{display:block;max-width:100%;max-height:82vh;margin:auto;border-radius:6px}
.hzoom p{margin:10px 0;text-align:center}
.hzoom button{display:block;margin:0 auto;min-height:44px;padding:0 20px;border-radius:22px;border:1.5px solid #fff;background:#0f0c0c;color:#fff;font:700 15px Archivo,Arial,sans-serif;cursor:pointer}
@media(max-width:600px){.hfotos{flex-direction:column;align-items:stretch}.hfotos .hfoto{flex:none}.tl li{grid-template-columns:minmax(0,1fr)}.hgal .grade{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 12px}.hgal .hfoto,.hgal .hfoto:nth-child(-n+2){grid-column:span 1}.hgal .hfoto:first-child{grid-column:span 2}}
.t-social,.ebar{color:light-dark(#fff,#1b1300)}
@media(max-width:600px){.top{padding-block:14px}.brand{gap:12px}.brand .logo{width:58px;height:58px}.name{font-size:25px}.brand small{font-size:13px}.top .btn{padding:0 12px;font-size:14px}.tabs button{margin-right:22px}}
`
};
