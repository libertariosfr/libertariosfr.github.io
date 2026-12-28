/**
 * SERVIDOR DO APP DO TIME (Google Apps Script) — funciona com o motor dos sites de time.
 * Agenda, marcação de jogo, artilharia, história, ações sociais, informações e finanças.
 *
 * Como instalar (uma vez só):
 *  1. Crie uma planilha nova e vazia no Google e abra Extensões > Apps Script.
 *  2. Apague o que estiver no "Código.gs", cole este arquivo inteiro e salve.
 *  3. Em cima, escolha a função "configurar" e clique em Executar (autorize com a conta do time).
 *     Ela cria todas as abas e sorteia a senha da Área do time (aba Time, linha senha_admin).
 *  4. Implantar > Nova implantação > tipo "App da Web".
 *     Executar como: Eu · Quem pode acessar: Qualquer pessoa.
 *  5. Copie o link que termina em /exec e cole no time.js do site (linha api).
 */

/* ---------- o que muda de um time para outro ---------- */

const CFG = {
  nome: 'Libertários F.R.',
  apelido: 'Libertários',
  doTime: 'do Libertários',
  fuso: 'America/Sao_Paulo'
};

/** Primeiro conteúdo da planilha. Veio do Instagram público do time (dez/2026): confira e complete. */
function conteudoInicial_(email) {
  return {
    Time: [
      ['nome', CFG.nome], ['frase', 'Futebol e Resistência'], ['fundado_em', '2016'], ['campo', ''],
      ['cores', 'Vermelho e preto'], ['whatsapp', ''], ['instagram', '@libertariosfr'],
      ['senha_admin', 'lib-' + Utilities.getUuid().slice(0, 6)], ['avisar_email', email]
    ],
    Agenda: [
      ['', 'jogo', '02/05/2026', '13:30', 'Havana FC', '', '', '', '', 'Campo do Ipiranguinha', ''],
      ['', 'jogo', '20/11/2026', '10:00', 'Só de Virada', '', '', '', '', 'Rua Pedro Álvares Cabral, 304, Jardim Vila Galvão, Guarulhos', 'Final da Taça Bronze da Supercopa Popular 1º de Maio']
    ],
    Historia: [
      ['', '2016', 'A fundação', 'Nasce o Libertários Futebol e Resistência, time de futebol de várzea.'],
      ['', '2026', 'O primeiro troféu do ano', 'Conquistado no Complexo Esportivo Campo de Marte.'],
      ['', '2026', 'Campeão da Taça Bronze', 'Título na Supercopa Popular 1º de Maio, em final contra o Só de Virada.']
    ],
    Social: [],
    Info: [
      ['', 'Quem somos', 'Libertários Futebol e Resistência. Time de futebol de várzea antifascista e anticapitalista.'],
      ['', 'Camisa do time', 'R$ 100,00 a camisa. R$ 110,00 com nome e número.\nReserva pelo Instagram @libertariosfr.']
    ]
  };
}

/* ---------- abas e colunas ---------- */

const ABAS = {
  Time: ['chave', 'valor'],
  Agenda: ['id', 'tipo', 'data', 'horario', 'adversario', 'mando', 'gols_pro', 'gols_adv', 'titulo', 'local', 'obs'],
  Historia: ['id', 'ano', 'titulo', 'texto'],
  Social: ['id', 'data', 'titulo', 'texto'],
  Info: ['id', 'titulo', 'texto'],
  Pedidos: ['registrado_em', 'data_jogo', 'horario', 'time', 'responsavel', 'telefone', 'local', 'obs'],
  Estatisticas: ['data', 'ano', 'adversario', 'jogador', 'gols', 'assistencias'],
  Caixa: ['id', 'registrado_em', 'data', 'tipo', 'categoria', 'descricao', 'valor', 'lancado_por', 'situacao', 'conferido_por', 'conferido_em', 'motivo', 'obs', 'comprovante_id'],
  Aprovadores: ['nome', 'sal', 'senha_cifrada', 'desde']
};

// nome usado no site -> coluna da planilha
const CAMPOS = {
  Agenda: { id: 'id', type: 'tipo', date: 'data', time: 'horario', opp: 'adversario', mando: 'mando', gp: 'gols_pro', gc: 'gols_adv', title: 'titulo', place: 'local', notes: 'obs' },
  Historia: { id: 'id', year: 'ano', title: 'titulo', text: 'texto' },
  Social: { id: 'id', date: 'data', title: 'titulo', text: 'texto' },
  Info: { id: 'id', title: 'titulo', text: 'texto' }
};
const TIPO_ABA = { ev: 'Agenda', hist: 'Historia', soc: 'Social', info: 'Info' };
const CHAVES_TIME = { name: 'nome', tag: 'frase', founded: 'fundado_em', campo: 'campo', cores: 'cores', whats: 'whatsapp', insta: 'instagram' };

/* ---------- entrada do site ---------- */

function doGet(e) {
  if (e && e.parameter && e.parameter.api === 'dados') return json_({ ok: dadosCache_() });
  return ContentService.createTextOutput('Servidor do app ' + CFG.doTime + ' no ar. Abra o site do time para usar.');
}

/** O site manda {fn: 'nome', args: [...]}; só as funções desta lista podem ser chamadas. */
function doPost(e) {
  let pedido;
  try { pedido = JSON.parse(e.postData.contents); } catch (x) { return json_({ erro: 'Pedido inválido.' }); }
  const permitidas = {
    getDados: getDados, entrar: entrar, salvarItem: salvarItem, excluirItem: excluirItem, pedidos: pedidos, reservar: reservar,
    finPublico: finPublico, enviarLanc: enviarLanc, entrarAprov: entrarAprov, decidirLanc: decidirLanc, verComp: verComp,
    trocarSenhaAprov: trocarSenhaAprov, aprovadores: aprovadores, salvarAprovador: salvarAprovador, removerAprovador: removerAprovador
  };
  const nome = pedido && pedido.fn;
  if (!Object.prototype.hasOwnProperty.call(permitidas, nome)) return json_({ erro: 'Ação desconhecida.' });
  try { return json_({ ok: permitidas[nome].apply(null, Array.isArray(pedido.args) ? pedido.args : []) }); }
  catch (x) { return json_({ erro: String((x && x.message) || x) }); }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- agenda e páginas ---------- */

function getDados() { return dadosCache_(); }

function entrar(senha) { senhaOk_(senha); return true; }

function salvarItem(senha, tipo, obj) {
  senhaOk_(senha);
  obj = obj || {};
  return comTrava_(function () {
    if (tipo === 'team') { salvarTime_(obj); return atualizado_(); }
    const aba = TIPO_ABA[tipo];
    if (!aba) throw new Error('Tipo inválido.');
    const sh = aba_(aba), head = cabecalho_(sh), mapa = CAMPOS[aba], reg = {};
    Object.keys(mapa).forEach(function (k) { if (k !== 'id' && obj[k] !== undefined) reg[mapa[k]] = obj[k]; });
    if (reg.data !== undefined) {
      reg.data = paraBR_(data_(reg.data));
      if (!reg.data) throw new Error('Confira a data.');
    }
    const atual = obj.id ? achar_(aba, obj.id) : null;
    if (obj.id && !atual) throw new Error('Esse item não existe mais na planilha. Atualize a página.');
    if (atual) gravar_(sh, atual._linha, head, reg);
    else { reg.id = novoId_(); gravar_(sh, sh.getLastRow() + 1, head, reg); }
    return atualizado_();
  });
}

function excluirItem(senha, tipo, id) {
  senhaOk_(senha);
  return comTrava_(function () {
    const aba = TIPO_ABA[tipo];
    if (!aba) throw new Error('Tipo inválido.');
    const r = achar_(aba, id);
    if (r) aba_(aba).deleteRow(r._linha);
    return atualizado_();
  });
}

function pedidos(senha) {
  senhaOk_(senha);
  return ler_('Pedidos').slice(-40).reverse().map(function (r) { delete r._linha; return r; });
}

/** Um time de fora marca um jogo numa data livre. Confirma na hora. */
function reservar(d) {
  d = d || {};
  const time = limpo_(d.team, 60), quem = limpo_(d.who, 60), fone = limpo_(d.phone, 30);
  const data = data_(d.date), hora = hora_(d.time), onde = limpo_(d.where, 40), obs = limpo_(d.obs, 300);
  if (!time || !quem || !fone || !data) throw new Error('Preencha nome do time, seu nome, telefone e a data.');
  if (fone.replace(/\D/g, '').length < 10) throw new Error('Confira o telefone: coloque o DDD.');
  if (data < hoje_()) throw new Error('Essa data já passou. Escolha outra data livre.');

  return comTrava_(function () {
    const livre = ler_('Agenda').filter(function (e) { return tipo_(e.tipo) === 'livre' && data_(e.data) === data; })[0];
    if (!livre) throw new Error('Essa data acabou de ser marcada por outro time. Escolha outra data livre.');
    const t = lerTime_();
    const mando = onde === 'No nosso campo' ? 'fora' : onde === 'A combinar' ? '' : 'casa';
    const local = mando === 'fora' ? 'Campo do ' + time : mando === 'casa' ? (t.campo || 'Campo ' + CFG.doTime) : 'A combinar';
    const horario = hora || hora_(livre.horario);
    const sh = aba_('Agenda');
    gravar_(sh, livre._linha, cabecalho_(sh), {
      tipo: 'jogo', horario: horario, adversario: time, mando: mando, gols_pro: '', gols_adv: '', titulo: '', local: local,
      obs: obs ? 'Recado do adversário: ' + obs : 'Marcado pelo app'
    });
    const ps = aba_('Pedidos');
    gravar_(ps, ps.getLastRow() + 1, cabecalho_(ps), {
      registrado_em: agora_(), data_jogo: paraBR_(data), horario: horario, time: time, responsavel: quem, telefone: fone, local: local, obs: obs
    });
    avisar_('Jogo marcado pelo app: ' + (t.name || CFG.nome) + ' × ' + time, [
      'Um time marcou jogo pelo app.', '',
      'Data: ' + paraBR_(data) + (horario ? ' às ' + horario : ''), 'Adversário: ' + time,
      'Responsável: ' + quem + ', ' + fone, 'Local: ' + local, obs ? 'Recado: ' + obs : ''
    ]);
    return { dados: atualizado_(), jogo: { date: data, time: horario, opp: time, place: local, mando: mando } };
  });
}

/* ---------- finanças ----------
 * Lançar é aberto, com comprovante. Só conta no saldo depois que um aprovador confere,
 * e ninguém aprova o próprio lançamento. O comprovante só abre para aprovadores. */

const MAX_PENDENTES = 60;
const MAX_ARQUIVO = 8e6;
const MIMES = /^(application\/pdf|image\/(jpeg|png|webp|gif|heic|heif))$/;

function finPublico() {
  return ler_('Caixa').map(function (r) {
    return {
      id: r.id, type: r.tipo === 'saida' ? 'saida' : 'entrada', date: data_(r.data), value: valor_(r.valor),
      cat: r.categoria || 'Outros', desc: r.descricao, notes: r.obs, por: r.lancado_por, reg: r.registrado_em,
      status: situacao_(r.situacao), conf: r.conferido_por, confEm: r.conferido_em, motivo: r.motivo, comp: !!r.comprovante_id
    };
  }).filter(function (l) { return l.date && l.value > 0; })
    .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
}

function enviarLanc(o) {
  o = o || {};
  if (o.site) throw new Error('Não foi possível enviar.'); // campo escondido: só robô preenche
  const tipo = o.type === 'saida' ? 'saida' : o.type === 'entrada' ? 'entrada' : '';
  const data = data_(o.date), valor = Math.round(Number(o.value) * 100) / 100, por = limpo_(o.por, 60), arq = o.arquivo || {};
  if (!tipo) throw new Error('Escolha entrada ou saída.');
  if (!(valor > 0) || valor > 1e6) throw new Error('Confira o valor.');
  if (!data) throw new Error('Informe a data.');
  if (data > hoje_()) throw new Error('A data não pode estar no futuro.');
  if (por.length < 2) throw new Error('Informe seu nome.');
  if (!arq.dados) throw new Error('Anexe o comprovante (foto, print ou PDF).');
  if (!MIMES.test(String(arq.mime))) throw new Error('O comprovante precisa ser uma foto, um print ou um PDF.');
  if (String(arq.dados).length * 0.75 > MAX_ARQUIVO) throw new Error('Arquivo grande demais (máximo 8 MB).');

  return comTrava_(function () {
    const pend = ler_('Caixa').filter(function (r) { return situacao_(r.situacao) === 'pendente'; }).length;
    if (pend >= MAX_PENDENTES) throw new Error('Há lançamentos demais esperando aprovação. Peça a um aprovador para conferir a fila.');
    const id = novoId_();
    const nomeArq = data + ' ' + tipo + ' ' + id + ' ' + limpo_(arq.nome, 60).replace(/[^\w.\- ]+/g, '_');
    const blob = Utilities.newBlob(Utilities.base64Decode(arq.dados), arq.mime, nomeArq);
    const compId = pastaComprovantes_().createFile(blob).getId();
    const sh = aba_('Caixa');
    gravar_(sh, sh.getLastRow() + 1, cabecalho_(sh), {
      id: id, registrado_em: agora_(), data: paraBR_(data), tipo: tipo, categoria: limpo_(o.cat, 60) || 'Outros',
      descricao: limpo_(o.desc, 140), valor: valor.toFixed(2).replace('.', ','), lancado_por: por, situacao: 'pendente',
      obs: limpo_(o.notes, 300), comprovante_id: compId
    });
    return finPublico();
  });
}

function decidirLanc(nome, senha, id, acao, motivo) {
  const quem = aprovOk_(nome, senha), txt = limpo_(motivo, 200);
  const novo = { aprovar: 'aprovado', recusar: 'recusado', anular: 'anulado' }[acao];
  if (!novo) throw new Error('Ação inválida.');
  if (acao !== 'aprovar' && txt.length < 3) throw new Error('Escreva o motivo.');
  return comTrava_(function () {
    const r = achar_('Caixa', id);
    if (!r) throw new Error('Lançamento não encontrado.');
    const st = situacao_(r.situacao);
    if (acao === 'anular' ? st !== 'aprovado' : st !== 'pendente') throw new Error('Esse lançamento já foi conferido por outra pessoa. Atualize a página.');
    if (acao === 'aprovar' && norm_(r.lancado_por) === norm_(quem)) throw new Error('Foi você quem lançou. Outro aprovador precisa conferir este.');
    const sh = aba_('Caixa');
    gravar_(sh, r._linha, cabecalho_(sh), { situacao: novo, conferido_por: quem, conferido_em: agora_(), motivo: txt });
    return finPublico();
  });
}

function verComp(nome, senha, id) {
  aprovOk_(nome, senha);
  const r = achar_('Caixa', id);
  if (!r || !r.comprovante_id) throw new Error('Esse lançamento não tem comprovante.');
  const b = DriveApp.getFileById(r.comprovante_id).getBlob();
  return { nome: b.getName(), mime: b.getContentType(), dados: Utilities.base64Encode(b.getBytes()) };
}

function entrarAprov(nome, senha) { return aprovOk_(nome, senha); }

function trocarSenhaAprov(nome, senha, nova) {
  const quem = aprovOk_(nome, senha);
  return comTrava_(function () { gravarAprov_(quem, nova); return true; });
}

function aprovadores(senha) { senhaOk_(senha); return listaAprov_(); }

function salvarAprovador(senha, nome, nova) {
  senhaOk_(senha);
  const n = limpo_(nome, 40);
  if (norm_(n).length < 2) throw new Error('Informe o nome.');
  return comTrava_(function () { gravarAprov_(n, nova); return listaAprov_(); });
}

function removerAprovador(senha, nome) {
  senhaOk_(senha);
  return comTrava_(function () {
    const r = acharAprov_(nome);
    if (r) aba_('Aprovadores').deleteRow(r._linha);
    return listaAprov_();
  });
}

function listaAprov_() { return ler_('Aprovadores').map(function (r) { return { nome: r.nome, desde: r.desde }; }); }

function acharAprov_(nome) {
  const n = norm_(nome);
  return n ? ler_('Aprovadores').filter(function (r) { return norm_(r.nome) === n; })[0] : null;
}

function gravarAprov_(nome, nova) {
  if (String(nova || '').length < 6) throw new Error('A senha precisa ter pelo menos 6 caracteres.');
  const sh = aba_('Aprovadores'), r = acharAprov_(nome), sal = Utilities.getUuid();
  const reg = { sal: sal, senha_cifrada: cifra_(sal, nova) };
  if (!r) { reg.nome = nome; reg.desde = agora_().slice(0, 10); }
  gravar_(sh, r ? r._linha : sh.getLastRow() + 1, cabecalho_(sh), reg);
}

function aprovOk_(nome, senha) {
  const alvo = 'aprov_' + norm_(nome);
  tentativas_(alvo);
  const r = acharAprov_(nome);
  if (!r || !r.sal || cifra_(r.sal, senha) !== r.senha_cifrada) { errou_(alvo); throw new Error('Nome ou senha incorretos.'); }
  return r.nome;
}

function cifra_(sal, senha) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sal + '|' + String(senha), Utilities.Charset.UTF_8));
}

function pastaComprovantes_() {
  const props = PropertiesService.getScriptProperties(), id = props.getProperty('PASTA_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* pasta apagada: cria outra */ } }
  const p = DriveApp.createFolder('Comprovantes do caixa ' + CFG.doTime);
  props.setProperty('PASTA_ID', p.getId());
  return p;
}

function situacao_(s) {
  s = norm_(s);
  return ['aprovado', 'recusado', 'anulado'].indexOf(s) >= 0 ? s : 'pendente';
}

function valor_(s) {
  let t = String(s || '').replace(/[^\d,.]/g, '');
  if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
  return Number(t) || 0;
}

/* ---------- configuração inicial ---------- */

function configurar() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Abra o Apps Script a partir da planilha: Extensões > Apps Script.');
  PropertiesService.getScriptProperties().setProperty('PLANILHA_ID', ss.getId());
  const inicial = conteudoInicial_(Session.getEffectiveUser().getEmail() || '');
  Object.keys(ABAS).forEach(function (nome) {
    const sh = aba_(nome), linhas = inicial[nome] || [];
    if (sh.getLastRow() <= 1 && linhas.length) {
      if (ABAS[nome][0] === 'id') linhas.forEach(function (l) { l[0] = novoId_(); });
      sh.getRange(2, 1, linhas.length, ABAS[nome].length).setNumberFormat('@').setValues(linhas.map(function (l) { return l.map(seguro_); }));
    }
    sh.autoResizeColumns(1, ABAS[nome].length);
  });
  ['Página1', 'Planilha1', 'Sheet1'].forEach(function (n) {
    const s = ss.getSheetByName(n);
    if (s && s.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(s);
  });
  pastaComprovantes_();              // já pede a permissão do Drive
  MailApp.getRemainingDailyQuota();  // já pede a permissão de enviar e-mail
  limparCache();
  Logger.log('Pronto! Senha da Área do time: ' + chaveTime_('senha_admin') + ' (dá para trocar na aba Time). Agora: Implantar > Nova implantação > App da Web.');
}

/* ---------- cache: o app não relê a planilha inteira a cada visita ---------- */

const CACHE_CHAVE = 'dados_app_v1', CACHE_SEG = 3600, CACHE_PEDACO = 30000;

function dadosCache_() {
  try {
    const c = CacheService.getScriptCache(), n = Number(c.get(CACHE_CHAVE + '_n'));
    if (n > 0) {
      const chaves = [];
      for (let i = 0; i < n; i++) chaves.push(CACHE_CHAVE + '_' + i);
      const partes = c.getAll(chaves);
      if (chaves.every(function (k) { return partes[k] != null; })) return JSON.parse(chaves.map(function (k) { return partes[k]; }).join(''));
    }
  } catch (e) { /* cache indisponível: lê a planilha */ }
  return guardarCache_(montar_());
}

function guardarCache_(dados) {
  try {
    const txt = JSON.stringify(dados), mapa = {};
    let n = 0;
    for (let i = 0; i < txt.length; i += CACHE_PEDACO) mapa[CACHE_CHAVE + '_' + (n++)] = txt.slice(i, i + CACHE_PEDACO);
    mapa[CACHE_CHAVE + '_n'] = String(n);
    CacheService.getScriptCache().putAll(mapa, CACHE_SEG);
  } catch (e) { /* sem cache, segue normal */ }
  return dados;
}

function limparCache() { CacheService.getScriptCache().remove(CACHE_CHAVE + '_n'); }

/** Roda sozinho quando alguém edita a planilha à mão. */
function onEdit() { limparCache(); }

function atualizado_() { limparCache(); return guardarCache_(montar_()); }

/* ---------- ajudantes ---------- */

let PLANILHA_ = null;
function planilha_() {
  if (PLANILHA_) return PLANILHA_;
  const id = PropertiesService.getScriptProperties().getProperty('PLANILHA_ID');
  PLANILHA_ = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  return PLANILHA_;
}

function aba_(nome) {
  const ss = planilha_();
  let sh = ss.getSheetByName(nome);
  if (!sh) {
    sh = ss.insertSheet(nome);
    sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).setNumberFormat('@');
    sh.getRange(1, 1, 1, ABAS[nome].length).setValues([ABAS[nome]]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function cabecalho_(sh) {
  return sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(function (h) { return String(h).trim().toLowerCase(); });
}

function ler_(nome) {
  const sh = aba_(nome), v = sh.getDataRange().getDisplayValues(), head = v[0].map(function (h) { return String(h).trim().toLowerCase(); });
  const idCol = head.indexOf('id'), out = [];
  for (let i = 1; i < v.length; i++) {
    if (!v[i].some(function (c) { return String(c).trim() !== ''; })) continue;
    const o = { _linha: i + 1 };
    head.forEach(function (h, j) { if (h) o[h] = String(v[i][j] == null ? '' : v[i][j]).trim(); });
    if (idCol >= 0 && !o.id) { o.id = novoId_(); sh.getRange(i + 1, idCol + 1).setNumberFormat('@').setValue(o.id); }
    out.push(o);
  }
  return out;
}

function achar_(aba, id) { return id ? ler_(aba).filter(function (r) { return r.id === String(id); })[0] : null; }

function gravar_(sh, linha, head, reg) {
  if (linha > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 100);
  const r = sh.getRange(linha, 1, 1, head.length);
  const atual = linha <= sh.getLastRow() ? r.getDisplayValues()[0] : head.map(function () { return ''; });
  r.setNumberFormat('@').setValues([head.map(function (h, j) { return seguro_(h in reg ? reg[h] : atual[j]); })]);
}

function montar_() {
  const conv = function (aba) {
    return ler_(aba).map(function (r) {
      const o = {};
      Object.keys(CAMPOS[aba]).forEach(function (k) { o[k] = r[CAMPOS[aba][k]] || ''; });
      return o;
    });
  };
  const events = conv('Agenda').map(function (e) { e.type = tipo_(e.type); e.date = data_(e.date); e.time = hora_(e.time); return e; })
    .filter(function (e) { return e.date; });
  const social = conv('Social').map(function (s) { s.date = data_(s.date); return s; }).filter(function (s) { return s.date; });
  // gols e assistências por jogador e por jogo: [data, jogador, gols, assistências]
  const stats = ler_('Estatisticas').map(function (r) {
    return [data_(r.data), r.jogador || '', Number(r.gols) || 0, Number(r.assistencias) || 0];
  }).filter(function (s) { return s[0] && s[1]; });
  return { team: lerTime_(), events: events, social: social, history: conv('Historia'), info: conv('Info'), stats: stats };
}

function lerTime_() {
  const kv = {};
  ler_('Time').forEach(function (r) { kv[String(r.chave || '').toLowerCase()] = r.valor || ''; });
  const t = {};
  Object.keys(CHAVES_TIME).forEach(function (k) { t[k] = kv[CHAVES_TIME[k]] || ''; });
  t.name = t.name || CFG.nome;
  return t;
}

function chaveTime_(nome) {
  const r = ler_('Time').filter(function (x) { return String(x.chave || '').toLowerCase() === nome; })[0];
  return r ? r.valor : '';
}

function salvarTime_(obj) {
  const sh = aba_('Time'), head = cabecalho_(sh), linhas = ler_('Time');
  Object.keys(CHAVES_TIME).forEach(function (k) {
    if (obj[k] === undefined) return;
    const chave = CHAVES_TIME[k];
    const r = linhas.filter(function (x) { return String(x.chave || '').toLowerCase() === chave; })[0];
    gravar_(sh, r ? r._linha : sh.getLastRow() + 1, head, { chave: chave, valor: limpo_(obj[k], 200) });
  });
}

function senhaOk_(p) {
  tentativas_('time');
  const s = chaveTime_('senha_admin');
  if (!s) throw new Error('Cadastre uma senha na aba Time (linha senha_admin).');
  if (String(p) !== String(s)) { errou_('time'); throw new Error('Senha incorreta.'); }
}

/** Depois de 15 senhas erradas, aquele acesso fica fechado por 10 minutos. */
function tentativas_(alvo) {
  if (Number(CacheService.getScriptCache().get('erros_' + alvo)) >= 15) throw new Error('Muitas senhas erradas. Espere 10 minutos e tente de novo.');
}
function errou_(alvo) {
  const c = CacheService.getScriptCache(), k = 'erros_' + alvo;
  c.put(k, String((Number(c.get(k)) || 0) + 1), 600);
  Utilities.sleep(800);
}

function avisar_(assunto, linhas) {
  const para = chaveTime_('avisar_email');
  if (!para) return;
  try { MailApp.sendEmail(para, assunto, linhas.join('\n')); } catch (e) { /* o jogo já foi marcado; o aviso é opcional */ }
}

function comTrava_(fn) {
  const trava = LockService.getScriptLock();
  if (!trava.tryLock(15000)) throw new Error('O app está ocupado agora. Tente de novo em instantes.');
  try { return fn(); } finally { trava.releaseLock(); }
}

function tipo_(t) {
  const m = { 'jogo': 'jogo', 'livre': 'livre', 'data livre': 'livre', 'treino': 'treino', 'evento': 'evento' };
  return m[String(t || '').toLowerCase().trim()] || 'evento';
}

function data_(s) {
  s = String(s || '').trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return m[1] + '-' + pad_(m[2]) + '-' + pad_(m[3]);
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return m[3] + '-' + pad_(m[2]) + '-' + pad_(m[1]);
  return '';
}

function paraBR_(iso) { return iso ? iso.split('-').reverse().join('/') : ''; }

function hora_(s) {
  const m = String(s || '').trim().match(/^(\d{1,2})\s*[:hH]\s*(\d{2})?/);
  return m ? pad_(m[1]) + ':' + (m[2] || '00') : '';
}

function hoje_() { return Utilities.formatDate(new Date(), CFG.fuso, 'yyyy-MM-dd'); }
function agora_() { return Utilities.formatDate(new Date(), CFG.fuso, 'dd/MM/yyyy HH:mm'); }
function pad_(n) { return ('0' + n).slice(-2); }
function novoId_() { return Utilities.getUuid().slice(0, 8); }
function norm_(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
function limpo_(s, max) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max || 200); }

/** Impede que um texto vindo do site vire fórmula na planilha. */
function seguro_(s) {
  s = String(s == null ? '' : s).slice(0, 3000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
