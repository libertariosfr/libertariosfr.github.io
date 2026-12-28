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

  // Cabeçalho preto com a lateral listrada da camisa, abas vermelhas e próximo jogo em fundo preto
  css: `
.top{background:var(--blk)}
.top::before{content:"";position:absolute;inset:0 0 0 auto;width:min(46%,560px);clip-path:polygon(22% 0,100% 0,100% 100%,0 100%);
  background:repeating-linear-gradient(98deg,var(--red) 0 54px,#0f0c0c 54px 68px,var(--red) 68px 78px,#0f0c0c 78px 84px)}
.top .btn.ghost{background:#0f0c0c;border-color:#fff}
.name{font-family:'Protest Revolution','Protest Strike',Impact,sans-serif;text-transform:none;letter-spacing:.01em}
.brand .logo{filter:none;width:72px;height:72px;object-fit:contain}
.tabs{background:var(--red)}
.tabs button:hover{background:#0000002e}
.tabs button[aria-current=page]{border-color:#fff;background:#0f0c0c}
.next{background:#0f0c0c;color:#fff;border:0;--ink:#fff;--muted:#c4b8b4;--red2:#ff4a3c;--bg:#0f0c0c}
.hero{font-family:'Protest Revolution','Protest Strike',Impact,sans-serif;text-transform:none;font-size:clamp(38px,6vw,64px)}
.t-social,.ebar{color:light-dark(#fff,#1b1300)}
.day{border-radius:3px}
@media(max-width:600px){.top::before{width:44%;background:repeating-linear-gradient(98deg,var(--red) 0 34px,#0f0c0c 34px 43px,var(--red) 43px 50px,#0f0c0c 50px 54px)}.brand .logo{width:54px;height:54px}.top .btn{padding:0 12px;font-size:14px}}
`
};
