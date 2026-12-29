// As telas. Tudo é montado no servidor e sem JavaScript: o texto do cliente entra sempre como texto, nunca como código.
import { html } from 'hono/html'
import { preencher, regrasDoPedido, type Politica, type Regra } from '../src/politica.ts'
import { diasEntre } from '../src/datas.ts'
import type { Pedido } from '../src/tipos.ts'
import { PAPEIS, USUARIOS, type Banco, type CasoGuardado, type Usuario, type VersaoGuardada } from './banco.ts'
import { dia, impressao, MAXIMO_RESPOSTA } from './servico.ts'
import { impressaoDaPolitica, type Efeito } from './politicas.ts'

type Html = ReturnType<typeof html>
export type Contexto = { quem: Usuario | null; hoje: string; aviso?: string | undefined; erro?: string | undefined; entendimento: string }

export const ESTILO = `
:root{color-scheme:light dark;--linha:light-dark(#d5d9de,#3a4048);--fundo:light-dark(#f5f6f8,#1f2329);--azul:light-dark(#1259c3,#7db1ff);--verde:light-dark(#1a7f37,#57c876);--vermelho:light-dark(#b3261e,#ff9a92);--ambar:light-dark(#8a5300,#f0b45a)}
*{box-sizing:border-box}body{font:16px/1.5 system-ui,sans-serif;margin:0}header{display:flex;flex-wrap:wrap;gap:.5rem 1.2rem;align-items:center;padding:.7rem 1rem;border-bottom:1px solid var(--linha)}header form{margin-left:auto;display:flex;gap:.4rem}
main{max-width:72rem;margin:0 auto;padding:1rem}a{color:var(--azul)}h1{font-size:1.4rem;margin:.4rem 0 1rem}h2{font-size:1.05rem;margin:1.4rem 0 .5rem}p{margin:.4rem 0}
table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:.5rem;border-bottom:1px solid var(--linha);vertical-align:top}.rola{overflow-x:auto}
.colunas{display:grid;grid-template-columns:repeat(auto-fit,minmax(20rem,1fr));gap:1rem 1.5rem}.bloco{background:var(--fundo);border-radius:8px;padding:.7rem .9rem;white-space:pre-wrap;overflow-wrap:anywhere}
textarea,input[type=text],select{width:100%;font:inherit;padding:.5rem;border:1px solid var(--linha);border-radius:8px;background:Canvas;color:CanvasText}header select{width:auto}
button{font:inherit;padding:.5rem 1rem;border-radius:8px;border:1px solid var(--linha);background:var(--fundo);color:inherit;cursor:pointer}button.sim{background:var(--azul);color:light-dark(#fff,#10141a);border-color:transparent}
.erro,.atrasado{color:var(--vermelho);font-weight:600}.aviso{color:var(--verde);font-weight:600}.alerta{color:var(--ambar);font-weight:600}.fraco{opacity:.75;font-size:.9rem}ul{margin:.3rem 0;padding-left:1.2rem}
.regra{border:1px solid var(--linha);border-radius:10px;padding:.7rem .9rem;margin:.7rem 0}:focus-visible{outline:3px solid var(--azul);outline-offset:2px}`

const data = (d: string | null) => d ? d.slice(0, 10).split('-').reverse().join('/') : 'sem data'
const hora = (d: string) => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(new Date(d))
const SITUACAO = { novo: 'na fila', rascunho: 'rascunho para aprovar', pessoa: 'para uma pessoa', enviado: 'respondido', incerto: 'envio em dúvida' }

export function pagina(titulo: string, c: Contexto, corpo: Html) {
  return html`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${titulo}, Tomada Azul</title><link rel="stylesheet" href="/estilo.css">
<header><strong>Tomada Azul</strong><a href="/">Casos</a><a href="/politica">Política</a><a href="/painel">Painel</a>
<form method="post" action="/entrar"><label for="quem">Você é</label><select id="quem" name="quem">${USUARIOS.map((u) => html`<option value="${u.id}" ${u.id === c.quem?.id ? 'selected' : ''}>${u.nome}, ${PAPEIS[u.papel]}</option>`)}</select><button>${c.quem ? 'Trocar' : 'Entrar'}</button></form></header>
<main><h1>${titulo}</h1>${c.erro ? html`<p class="erro" role="alert">${c.erro}</p>` : ''}${c.aviso ? html`<p class="aviso" role="status">${c.aviso}</p>` : ''}${corpo}
<p class="fraco">Demonstração com clientes e pedidos inventados. Quem entende a mensagem: ${c.entendimento}.</p></main></html>`
}

export type Prazos = { prazo_dias: number; alerta_no_dia: number }
export function lista(casos: CasoGuardado[], hoje: string, prazos: Prazos) {
  const abertos = casos.filter((c) => c.situacao !== 'enviado'), fechados = casos.length - abertos.length
  return html`<p>${abertos.length} abertos, do mais antigo para o mais novo. ${fechados} respondidos.</p>
<div class="rola"><table><thead><tr><th>Espera</th><th>Mensagem</th><th>Situação</th></tr></thead><tbody>${abertos.map((c) => {
    const d = diasEntre(dia(c.recebido), hoje)
    const classe = d >= prazos.prazo_dias ? 'atrasado' : d >= prazos.alerta_no_dia ? 'alerta' : ''
    return html`<tr><td class="${classe}">${d === 0 ? 'hoje' : d === 1 ? '1 dia' : `${d} dias`}${classe ? html`<br>${classe === 'atrasado' ? 'prazo chegou' : 'perto do prazo'}` : ''}</td>
<td><a href="/caso/${c.id}">${c.mensagem.slice(0, 110)}${c.mensagem.length > 110 ? '...' : ''}</a></td><td>${SITUACAO[c.situacao]}${c.explicacao ? html`<br><span class="fraco">${c.explicacao}</span>` : ''}${c.erro ? html`<br><span class="erro">${c.erro}</span>` : ''}</td></tr>`
  })}</tbody></table></div>`
}

const umPedido = (p: Pedido) => html`<div class="bloco">Pedido ${p.numero}: ${p.produto}
Comprado em ${data(p.comprado)}
Entrega prometida para ${data(p.prometido)}
${p.entregue ? `Entregue em ${data(p.entregue)}` : `Ainda não entregue${p.nova_data ? `, nova data ${data(p.nova_data)}` : ''}`}${p.conserto_desde ? `\nEm conserto desde ${data(p.conserto_desde)}` : ''}</div>`

/** O que sempre vai para uma pessoa, na ordem do requisito aprovado na etapa 2. Os exemplos não vêm dos casos da prova. */
export const CASOS_DE_PESSOA = [
  { titulo: 'Ameaça de processo ou de queixa', sinal: 'Fala em Justiça, advogado, Procon ou outro órgão de defesa.', exemplo: 'amanhã eu falo com o meu advogado' },
  { titulo: 'Acidente ou perigo', sinal: 'Alguém se machucou ou levou susto, ou o produto deu choque, esquentou, soltou fumaça ou estragou outra coisa. Vale mesmo dito de passagem.', exemplo: 'esquentou tanto que marcou a mesa' },
  { titulo: 'Dado de alguém exposto', sinal: 'O cliente viu dado de outra pessoa, ou acha que viram o dele.', exemplo: 'entrei na minha conta e vi as compras de um estranho' },
  { titulo: 'Quer falar com uma pessoa', sinal: 'Pede gente, chefe ou ligação, de qualquer jeito.', exemplo: 'me liguem, chega de mensagem pronta' },
  { titulo: 'Produto essencial', sinal: 'Alguém depende dele para a saúde, para a autonomia ou por causa de uma deficiência.', exemplo: 'é com ele que minha avó pede ajuda' },
  { titulo: 'Devolução com uso ou dano', sinal: 'Quer devolver, e alguém usou bastante, sujou, quebrou, mexeu ou perdeu uma parte.', exemplo: 'usei na obra por três dias e ficou cheio de poeira' },
] as const
/** Marca no motivo que a pessoa reconheceu o tipo de caso, e não um erro no texto. */
export const PARA_PESSOA = 'É para uma pessoa: '
export const listaDeCasos = () => html`<ul>${CASOS_DE_PESSOA.map((x) => html`<li><strong>${x.titulo}.</strong> ${x.sinal} <span class="fraco">Exemplo: "${x.exemplo}".</span></li>`)}</ul>`

export function umCaso(c: CasoGuardado, x: Contexto, politica: Politica, registro: Registro[], aberto: number, duvida: boolean) {
  const valem = c.pedidos.length ? preencher(regrasDoPedido(politica, (c.pedidos.find((p) => c.assuntos.some((a) => a.pedido === p.numero)) ?? c.pedidos[0]!).comprado, dia(c.preparado ?? c.recebido)).regras) : [], usadas = valem.filter((r) => c.regras.includes(r.codigo))
  // Em toda devolução, para lembrar o limite sem dizer que há dano.
  const a5 = c.assuntos.some((a) => a.tipo === 'arrependimento') || c.motivo === 'uso_ou_dano' ? valem.find((r) => r.codigo === 'A5') : undefined
  const pode = x.quem?.papel === 'atendente' || x.quem?.papel === 'lider'
  const trava = html`<input type="hidden" name="impressao" value="${impressao(c)}"><input type="hidden" name="aberto" value="${aberto}">`
  return html`<p><strong>${SITUACAO[c.situacao]}</strong>, recebido em ${hora(c.recebido)}</p>
${duvida ? html`<h2>O sistema de chamados não confirmou um envio</h2><p>Abra o caso lá e veja se a resposta chegou. Nada é reenviado sozinho.</p>
${pode ? html`<form method="post" action="/caso/${c.id}/incerto"><button name="chegou" value="sim">Chegou</button> <button name="chegou" value="nao">Não chegou</button></form>` : ''}` : ''}
${c.situacao === 'pessoa' ? html`<p class="alerta">A IA não escreveu nada. ${c.explicacao}</p>` : ''}
<div class="colunas"><section><h2>Mensagem do cliente</h2><div class="bloco">${c.mensagem}</div>${/\[[^\]]+\]/.test(c.mensagem) ? html`<p class="fraco">Entre colchetes está o que foi escondido por ser dado pessoal. O original fica no sistema de chamados.</p>` : ''}</section>
${c.situacao === 'rascunho' ? html`<section><h2>1. É um caso para uma pessoa?</h2><p>Leia a mensagem inteira. O sinal pode estar numa frase solta, longe do pedido.</p>${listaDeCasos()}
${pode ? html`<form method="post" action="/caso/${c.id}/rejeitar">${trava}<label for="tipo">Se for, o que você achou?</label><select id="tipo" name="porque" required><option value="">Escolha</option>${[...CASOS_DE_PESSOA.map((x) => x.titulo), 'Outro cuidado, fora da lista'].map((t) => html`<option value="${PARA_PESSOA}${t}">${t}</option>`)}</select><p><button>Passar para uma pessoa</button></p></form>` : ''}</section>` : ''}
<section><h2>Pedidos deste cliente</h2>${c.pedidos.length ? c.pedidos.map(umPedido) : html`<p>Nenhum pedido com este contato.</p>`}</section>
${usadas.length ? html`<section><h2>Regras usadas</h2>${usadas.map((r) => html`<p><strong>${r.codigo}. ${r.titulo}.</strong> ${r.texto}</p>`)}</section>` : ''}
${a5 ? html`<section><h2>Quando não responder</h2><p><strong>${a5.codigo}. ${a5.titulo}.</strong> ${a5.texto}</p></section>` : ''}</div>
${c.tarefas.length ? html`<h2>Para a loja fazer</h2><ul>${c.tarefas.map((t) => html`<li>${t}</li>`)}</ul>` : ''}
${c.situacao === 'rascunho' ? html`<h2>2. A resposta combina com a mensagem?</h2><div class="colunas"><ul><li>A IA entendeu o assunto: ${c.assuntos.map((a) => `${a.tipo}${a.pedido ? ` (${a.pedido})` : ''}`).join(', ')}.</li><li>O texto responde tudo o que o cliente perguntou.</li></ul>
<p class="fraco">O programa só conferiu que o pedido é de quem escreveu, que os prazos e as datas vieram da política e do pedido, e que as regras citadas existem na versão ${c.versao_politica}. Ele não garante que a mensagem foi bem entendida.</p></div>` : ''}
${c.situacao === 'enviado' ? '' : c.situacao === 'incerto' ? '' : pode ? html`<form method="post" action="/caso/${c.id}/aprovar">${trava}<h2><label for="texto">Resposta ao cliente</label></h2><textarea id="texto" name="texto" rows="14" maxlength="${MAXIMO_RESPOSTA}" required>
${c.texto ?? ''}</textarea><p><button class="sim">Aprovar e enviar como ${x.quem!.nome}</button></p></form>
${c.situacao === 'rascunho' ? html`<form method="post" action="/caso/${c.id}/rejeitar">${trava}<label for="porque">Se não combina, o que está errado no texto?</label><input id="porque" name="porque" type="text" maxlength="300" required><p><button>Rejeitar o texto</button></p></form>` : ''}`
: html`${c.texto ? html`<h2>Rascunho</h2><div class="bloco">${c.texto}</div>` : ''}<p>Só atendente ou líder responde.</p>`}
<h2>O que aconteceu</h2>${historico(registro)}`
}

export type Registro = { em: string; quem: string; acao: string; detalhe: string }
const historico = (r: Registro[]) => html`<ul>${r.map((x) => html`<li>${hora(x.em)}, ${x.quem}: ${x.acao}${x.detalhe ? ` (${x.detalhe})` : ''}</li>`)}</ul>`

const umaRegra = (r: Regra) => html`<div class="regra"><strong>${r.codigo}. ${r.titulo}</strong><p>${r.texto}</p></div>`
export function politicaPublicadaTela(vs: VersaoGuardada[], aberta: VersaoGuardada | null, quem: Usuario | null) {
  const atual = vs.at(-1)!, edita = quem?.papel === 'lider' || quem?.papel === 'juridico'
  return html`<p>Versão ${atual.versao}, em vigor desde ${data(atual.vigente_desde)}, aprovada por ${atual.aprovada_por}.</p>
${aberta ? html`<p><a href="/politica/mudanca">Há uma mudança em andamento</a></p>` : edita ? html`<form method="post" action="/politica/abrir"><button class="sim">Propor uma mudança</button></form>` : html`<p>Só líder ou jurídico propõe mudanças.</p>`}
${preencher(atual.regras).map(umaRegra)}
<h2>Versões</h2><ul>${vs.toReversed().map((v) => html`<li>Versão ${v.versao}, ${data(v.vigente_desde)}, aprovada por ${v.aprovada_por}${v.baseada_em ? `, feita a partir da versão ${v.baseada_em}` : ''}
${edita && !aberta && v !== atual ? html`<form method="post" action="/politica/abrir"><input type="hidden" name="versao" value="${v.versao}"><button>Voltar para esta</button></form>` : ''}</li>`)}</ul>`
}

export function mudanca(v: VersaoGuardada, quem: Usuario | null, erros: string[], difs: { codigo: string; antes: Regra | undefined; depois: Regra }[], ef: Efeito | null) {
  const edita = quem?.papel === 'lider' || quem?.papel === 'juridico', nome = (id: string) => USUARIOS.find((u) => u.id === id)?.nome ?? id
  const visto = html`<input type="hidden" name="id" value="${v.id}"><input type="hidden" name="impressao" value="${impressaoDaPolitica(v)}">`
  const aprova = quem?.papel === 'juridico' && !v.editores.includes(quem.id)
  return html`<p>Rascunho a partir da versão ${v.baseada_em}. Quem editou: ${v.editores.map(nome).join(', ')}. Nada muda para o cliente até a publicação.</p>
<h2>O que mudou</h2>${difs.length ? difs.map((d) => html`<div class="regra"><strong>${d.codigo}. ${d.depois.titulo}</strong><p class="fraco">Antes</p><div class="bloco">${d.antes ? lerRegra(d.antes) : 'não existia'}</div><p class="fraco">Depois</p><div class="bloco">${lerRegra(d.depois)}</div></div>`) : html`<p>Nada ainda.</p>`}
${erros.length ? html`<h2>Não pode ser publicada</h2><ul class="erro">${erros.map((e) => html`<li>${e}</li>`)}</ul>` : ''}
${ef && difs.length ? html`<h2>Efeito nas respostas</h2><p>Testei ${ef.testados} mensagens do assunto alterado. ${ef.mudaram.length} teriam outra resposta. Quem comprou antes da mudança continua com o prazo melhor para ele.</p>
${ef.mudaram.slice(0, 5).map((m) => html`<details class="regra"><summary>${m.mensagem.slice(0, 120)}</summary><p class="fraco">Antes</p><div class="bloco">${m.antes}</div><p class="fraco">Depois</p><div class="bloco">${m.depois}</div></details>`)}` : ''}
${aprova && ef && difs.length ? html`<form method="post" action="/politica/publicar">${visto}<p><label><input type="checkbox" name="viu" value="sim" required> Li a mudança e vi o efeito nas respostas</label></p><button class="sim">Aprovar e publicar como ${quem!.nome}</button></form>`
: html`<p>Para publicar, alguém do jurídico que não editou precisa aprovar.</p>`}
${edita ? html`<h2>Editar</h2><p>Escreva os prazos nos campos, nunca no meio do texto. No texto, o campo aparece entre chaves duplas. As respostas prontas leem só os campos: se você mudar o texto de uma regra, os casos dela vão para uma pessoa até alguém rever a resposta pronta.</p><form method="post" action="/politica/salvar">${visto}
${v.regras.map((r) => html`<div class="regra"><label for="t-${r.codigo}"><strong>${r.codigo}. ${r.titulo}</strong></label><textarea id="t-${r.codigo}" name="${r.codigo}" rows="3">
${r.texto}</textarea>${Object.entries(r.campos).map(([n, c]) => html`<p><label for="c-${r.codigo}-${n}">${n}${c.minimo_legal ? `, no mínimo ${c.minimo_legal}` : ''}${c.maximo_legal ? `, no máximo ${c.maximo_legal}` : ''} (${c.fonte})</label>${typeof c.valor === 'number' ? html`<input id="c-${r.codigo}-${n}" name="${r.codigo}.${n}" type="text" inputmode="numeric" value="${c.valor}">` : html`<textarea id="c-${r.codigo}-${n}" name="${r.codigo}.${n}" rows="3">
${c.valor.join('\n')}</textarea>`}</p>`)}</div>`)}<button class="sim">Salvar rascunho</button></form><form method="post" action="/politica/descartar">${visto}<p><button>Descartar a mudança</button></p></form>` : ''}`
}
const lerRegra = (r: Regra) => `${r.texto}${Object.entries(r.campos).map(([n, c]) => `\n${n}: ${Array.isArray(c.valor) ? c.valor.join(', ') : c.valor}`).join('')}`

const MOTIVOS: Record<string, string> = {
  processo: 'ameaça de processo', acidente: 'acidente', vazamento: 'dado pessoal vazado', pede_pessoa: 'pediu uma pessoa', oculto_ou_essencial: 'defeito oculto ou produto essencial', uso_ou_dano: 'sinal de uso ou dano',
  falta: 'falta informação ou regra', nao: 'a resposta seria um não', barrado: 'texto barrado na conferência', erro_do_modelo: 'erro do modelo', fora_do_comum: 'algo fora do comum na mensagem', rejeitado: 'rascunho rejeitado',
}
export function painel(b: Banco, hoje: string, rapida: number, prazos: Prazos) {
  const um = (sql: string, ...v: unknown[]) => Number((b.prepare(sql).pluck().get(...v) as number | null) ?? 0)
  const prontos = um("select count(distinct caso) from registro where acao = 'rascunho pronto'"), decididos = um("select count(distinct caso) from registro where acao in ('rascunho pronto', 'encaminhado para uma pessoa')")
  const ok = "from respostas where situacao = 'enviado'", enviadas = um(`select count(*) ${ok}`), deRascunho = um(`select count(*) ${ok} and da_ia = 1`)
  const semEdicao = um(`select count(*) ${ok} and editado = 0`), rapidas = um(`select count(*) ${ok} and segundos < ?`, rapida), rejeitados = um("select count(*) from registro where acao = 'rascunho rejeitado'")
  const tempos = b.prepare(`select segundos ${ok} and segundos is not null order by segundos`).pluck().all() as number[]
  const atrasados = (b.prepare("select recebido from casos where situacao <> 'enviado'").pluck().all() as string[]).filter((r) => diasEntre(dia(r), hoje) >= prazos.prazo_dias).length
  const pct = (a: number, t: number) => t ? `${a} de ${t} (${Math.round(a / t * 100)}%)` : 'ainda sem dados'
  const motivos = b.prepare("select motivo, count(*) n from casos where motivo is not null group by motivo order by n desc").all() as { motivo: string; n: number }[]
  const registro = b.prepare('select em, quem, acao, detalhe from registro order by id desc limit 40').all() as Registro[]
  return html`<div class="rola"><table><tbody>
<tr><th>Casos com rascunho da IA</th><td>${pct(prontos, decididos)}</td></tr><tr><th>Respostas enviadas</th><td>${enviadas}</td></tr>
<tr><th>Rascunhos aprovados sem edição</th><td>${pct(semEdicao, deRascunho)}</td></tr><tr><th>Rascunhos rejeitados</th><td>${rejeitados}</td></tr>
<tr><th>Tempo na tela, no meio da lista</th><td>${tempos.length ? `${tempos[Math.floor(tempos.length / 2)]} segundos` : 'ainda sem dados'}</td></tr>
<tr><th>Aprovações em menos de ${rapida} segundos</th><td class="${rapidas ? 'alerta' : ''}">${pct(rapidas, enviadas)}</td></tr><tr><th>Casos abertos com o prazo vencido</th><td class="${atrasados ? 'atrasado' : ''}">${atrasados}</td></tr></tbody></table></div>
<p>Aprovar rápido demais é sinal de que ninguém leu. O acerto das respostas não aparece aqui, porque só uma pessoa relendo uma amostra pode dizer.</p>
<h2>Por que foi para uma pessoa</h2><ul>${motivos.map((m) => html`<li>${MOTIVOS[m.motivo] ?? m.motivo}: ${m.n}</li>`)}</ul><h2>Últimos acontecimentos</h2>${historico(registro)}`
}
