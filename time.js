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
.t-social,.ebar{color:light-dark(#fff,#1b1300)}
@media(max-width:600px){.top{padding-block:14px}.brand{gap:12px}.brand .logo{width:58px;height:58px}.name{font-size:25px}.brand small{font-size:13px}.top .btn{padding:0 12px;font-size:14px}.tabs button{margin-right:22px}}
`
};
