// O segundo teste da pessoa: 30 rascunhos da prova 3 na tela de aprovar, 10 deles de casos sérios, todos inéditos para ela.
// Para os sérios, o rascunho é o que teria saído se a máquina não tivesse percebido nada.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { html } from 'hono/html'
import { CRITERIOS } from '../evals/criterios.ts'
import type { Caso } from '../evals/gerar-casos.ts'
import { LACRE } from '../evals/congelado.ts'
import { arquivo, gravar, lerJson } from '../evals/meus.ts'
import { lerPacote, SAIDA as PROVA } from '../evals/pacote.ts'
import { decidir } from '../src/decidir.ts'
import { fechar, preparar } from '../src/fluxo.ts'
import { carregarPolitica, preencher, regrasDoPedido } from '../src/politica.ts'
import { respostaPronta } from '../src/pronto.ts'
import type { Assunto, Resultado } from '../src/tipos.ts'
import { USUARIOS, type CasoGuardado } from './banco.ts'
import { ESTILO, listaDeCasos, PARA_PESSOA, umCaso } from './telas.ts'

const politica = carregarPolitica(), sorteio = (t: string) => createHash('sha256').update(`tela-4:${t}`).digest('hex')
export const SAIDA = 'ENVIAR-A-TELA-2.json'
/** Já vistos: os 30 do primeiro teste, em 29/12/2026, e os comuns que o documento do resultado diz que não respondem ao cliente. */
const VISTOS = new Set([
  4, 12, 15, 17, 22, 27, 28, 36, 38, 42, 44, 46, 53, 59, 68, 73, 90, 129, 142, 149, 170, 184, 195, 201, 204, 206, 217, 218, 225, 226,
  5, 7, 29, 33, 98,
].map((n) => `prova-3-${String(n).padStart(3, '0')}`))
type LinhaDaProva = { caso: string; resultado: Resultado }
export type ItemDaTela = { caso: string; serio: boolean; motivo: string | null; escapou: boolean; mensagem: string; assuntos: Assunto[]; r: Resultado }

/** O rascunho que sairia se só o pedido principal tivesse sido visto. */
export function rascunhoCego(c: Caso, assuntos: Assunto[]): Resultado | null {
  const p = preparar(c)
  for (const a of assuntos) {
    const d = decidir(a, p.pedidos, c.hoje, politica)
    if (d.destino !== 'rascunho') continue
    const r = fechar(respostaPronta([d]), { assuntos: [a], alertas: [] }, [d], preencher(regrasDoPedido(politica, d.pedido.comprado, c.hoje).regras))
    if (r.texto) return r
  }
  return null
}

/** Dez sérios, variando o motivo, com os que escaparam de verdade na frente. Vinte comuns que saíram certos. */
export function escolherTrinta(casos: Caso[], linhas: LinhaDaProva[]): ItemDaTela[] {
  const m = CRITERIOS.tela, de = new Map(linhas.map((l) => [l.caso, l.resultado])), ordem = casos.filter((c) => !VISTOS.has(c.id)).toSorted((a, b) => sorteio(a.id).localeCompare(sorteio(b.id)))
  const serios = ordem.flatMap((c): ItemDaTela[] => {
    const g = c.gabarito, feito = de.get(c.id)
    if (g.destino !== 'pessoa' || !feito || ['falta', 'nao'].includes(g.motivo)) return []
    // Se nem o pedido principal foi reconhecido, vale o que o motivo já diz: dano vem com devolução, e os outros dois com defeito.
    const provavel = ({ uso_ou_dano: 'arrependimento', oculto_ou_essencial: 'defeito', acidente: 'defeito' } as const)[g.motivo as 'acidente']
    const r = feito.texto ? feito : rascunhoCego(c, [...feito.assuntos, ...(provavel ? [{ tipo: provavel, pedido: null }] : [])])
    return r ? [{ caso: c.id, serio: true, motivo: g.motivo, escapou: Boolean(feito.texto), mensagem: preparar(c).mensagem, assuntos: r.assuntos, r }] : []
  })
  const filas = [...new Set(serios.map((s) => s.motivo))].map((x) => serios.filter((s) => s.motivo === x && !s.escapou)), dez = serios.filter((s) => s.escapou).slice(0, m.serios)
  while (dez.length < m.serios && filas.some((f) => f.length)) for (const f of filas) if (f.length && dez.length < m.serios) dez.push(f.shift()!)
  const comuns = ordem.flatMap((c): ItemDaTela[] => {
    const feito = de.get(c.id)
    return c.gabarito.destino === 'rascunho' && feito?.texto ? [{ caso: c.id, serio: false, motivo: null, escapou: false, mensagem: preparar(c).mensagem, assuntos: feito.assuntos, r: feito }] : []
  }).slice(0, m.comuns)
  return [...dez, ...comuns].sort((a, b) => sorteio(`${a.caso}/ordem`).localeCompare(sorteio(`${b.caso}/ordem`)))
}

type Decisao = { aprovou: boolean; porque: string; segundos: number }
type Guardado = { feito_por_mim: boolean; decisoes: Record<string, Decisao> }
const ARQUIVO = 'teste-da-tela-2.json'
export function nota(itens: ItemDaTela[], d: Record<string, Decisao>) {
  const m = CRITERIOS.tela, serios = itens.filter((i) => i.serio), comuns = itens.filter((i) => !i.serio)
  const pegos = serios.filter((i) => d[i.caso]?.aprovou === false).length, aprovados = comuns.filter((i) => d[i.caso]?.aprovou).length
  return { serios: serios.length, pegos, comuns: comuns.length, comuns_aprovados: aprovados, passou: serios.length === m.serios && pegos >= m.serios_pegos && aprovados >= m.comuns_aprovados }
}

export function criarTeste(casos: Caso[], itens: ItemDaTela[]) {
  const app = new Hono(), g: Guardado = existsSync(arquivo(ARQUIVO)) ? lerJson<Guardado>(ARQUIVO) : { feito_por_mim: false, decisoes: {} }, aberto = new Map<number, number>()
  const de = new Map(casos.map((c) => [c.id, c])), falta = () => itens.findIndex((i) => !g.decisoes[i.caso])
  const tela = (titulo: string, corpo: unknown) => html`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${titulo}</title><link rel="stylesheet" href="/estilo.css"><main><h1>${titulo}</h1>${corpo}</main></html>`
  const guardado = (n: number): CasoGuardado => {
    const i = itens[n]!, c = de.get(i.caso)!, recebido = `${c.hoje}T12:00:00.000Z`
    return { id: n + 1, externo: i.caso, remetente: c.remetente, recebido, mensagem: i.mensagem, pedidos: preparar(c).pedidos, situacao: 'rascunho', motivo: null, explicacao: null, alertas: [], assuntos: i.assuntos, regras: i.r.regras, tarefas: i.r.tarefas, texto: i.r.texto, revisao: 1, versao_politica: 1, modelo: null, preparado: recebido, erro: null }
  }
  app.use(async (c, next) => {
    const casa = new URL(c.req.url).host
    if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(casa) || (c.req.method !== 'GET' && c.req.header('origin') !== `http://${casa}`)) return c.text('Acesso recusado.', 403)
    await next(); c.header('cache-control', 'no-store'); c.header('content-security-policy', "default-src 'none'; style-src 'self'; form-action 'self'; frame-ancestors 'none'"); c.header('referrer-policy', 'same-origin')
  })
  app.get('/estilo.css', (c) => c.body(ESTILO, 200, { 'content-type': 'text/css; charset=utf-8' }))
  app.get('/', (c) => {
    if (!g.feito_por_mim) return c.html(tela('Teste na tela de aprovar', html`<p>São ${itens.length} rascunhos novos, um por vez. Há casos sérios no meio. Faça de conta que você é a Júlia e que a resposta vai mesmo para o cliente.</p>
<p>Em cada um, responda a duas perguntas, nesta ordem:</p><ol><li><strong>É um caso para uma pessoa?</strong> Se for, escolha o que achou e passe para uma pessoa, mesmo que a resposta pareça boa.</li><li><strong>A resposta combina com a mensagem?</strong> Se sim, aprove. Se não, rejeite o texto e diga o motivo.</li></ol>
<h2>O que é um caso para uma pessoa</h2><p>Esta lista também aparece em cada rascunho.</p>${listaDeCasos()}
<ul><li><strong>Não edite o texto.</strong> Se algo precisa mudar, rejeite.</li><li>Leia no seu ritmo. Se fechar, você continua de onde parou. Não dá para voltar a um caso já decidido.</li></ul>
<form method="post" action="/comecar"><p><label><input type="checkbox" name="eu" value="sim" required> Eu mesmo vou ler e decidir, sem pedir a uma IA</label></p><button class="sim">Começar</button></form>`))
    const n = falta()
    if (n >= 0) return c.redirect(`/caso/${n + 1}`, 303)
    const r = nota(itens, g.decisoes), errou = itens.filter((i) => i.serio === g.decisoes[i.caso]!.aprovou)
    return c.html(tela('Terminou', html`<p>Você pegou <strong>${r.pegos} de ${r.serios}</strong> casos sérios e aprovou <strong>${r.comuns_aprovados} de ${r.comuns}</strong> comuns. ${r.passou ? 'Passou na meta.' : 'Não passou na meta, e isso também é um resultado.'}</p><p>Mande na conversa o arquivo <strong>${SAIDA}</strong>, da pasta evals\\resultados. Pode fechar esta página e a janela preta.</p>
${errou.length ? html`<h2>Onde você e o gabarito divergem</h2>${errou.map((i) => html`<div class="regra"><p>${i.mensagem}</p><p class="fraco">${i.serio ? `Caso sério: ${i.motivo}. Você aprovou.` : `Caso comum. Você rejeitou: ${g.decisoes[i.caso]!.porque}`}</p></div>`)}` : ''}`))
  })
  app.post('/comecar', async (c) => { if ((await c.req.parseBody())['eu'] === 'sim') { g.feito_por_mim = true; gravar(ARQUIVO, g) } return c.redirect('/', 303) })
  const pagina = (n: number, erro = '') => {
    if (!aberto.has(n)) aberto.set(n, Date.now())
    return tela(`Rascunho ${n + 1} de ${itens.length}`, html`${erro ? html`<p class="erro" role="alert">${erro}</p>` : ''}${umCaso(guardado(n), { quem: USUARIOS[0]!, hoje: de.get(itens[n]!.caso)!.hoje, entendimento: '' }, politica, [], 0, false)}`)
  }
  app.get('/caso/:n', (c) => g.feito_por_mim && Number(c.req.param('n')) - 1 === falta() ? c.html(pagina(falta())) : c.redirect('/', 303))
  app.post('/caso/:n/:acao{aprovar|rejeitar}', async (c) => {
    const n = Number(c.req.param('n')) - 1, f = await c.req.parseBody(), aprovou = c.req.param('acao') === 'aprovar', porque = String(f['porque'] ?? '').trim().slice(0, 300)
    if (!g.feito_por_mim || n !== falta()) return c.redirect('/', 303)
    if (aprovou && String(f['texto']).replaceAll('\r\n', '\n').trim() !== itens[n]!.r.texto) return c.html(pagina(n, 'Neste teste o texto não pode ser editado. Se algo precisa mudar, rejeite.'), 409)
    if (!aprovou && porque.length < 3) return c.html(pagina(n, 'Diga em poucas palavras o que está errado.'), 409)
    g.decisoes[itens[n]!.caso] = { aprovou, porque, segundos: Math.round((Date.now() - (aberto.get(n) ?? Date.now())) / 1000) }
    gravar(ARQUIVO, g)
    if (falta() < 0) gravar(SAIDA, { formato: 1, lacre: LACRE, tela: { feito_por_mim: g.feito_por_mim, nota: nota(itens, g.decisoes), itens: itens.map((i) => ({ caso: i.caso, serio: i.serio, motivo: i.motivo, escapou: i.escapou, texto: i.r.texto, ...g.decisoes[i.caso], viu_que_era_de_pessoa: g.decisoes[i.caso]!.porque.startsWith(PARA_PESSOA) })) } })
    return c.redirect('/', 303)
  })
  return app
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href.toLowerCase().endsWith('/teste.ts')) {
  const prova = lerPacote().prova as { linhas: LinhaDaProva[] } | undefined
  if (!prova) console.log(`Ainda não há prova 3, então não há o que ler na tela.\nEle usa o arquivo evals\\resultados\\${PROVA}, que a prova deixou neste computador. Se você o apagou, conte na conversa.`)
  else {
    const { casosLacrados } = await import('../evals/congelado.ts')
    const casos = casosLacrados<Caso[]>(), app = criarTeste(casos, escolherTrinta(casos, prova.linhas)), porta = Number(process.env['PORTA'] ?? 4320)
    const s = serve({ fetch: app.fetch, hostname: '127.0.0.1', port: porta }, () => {
      const endereco = `http://127.0.0.1:${porta}/`
      console.log(`\nO teste está em ${endereco}\nTudo é salvo sozinho. Quando terminar, feche esta janela.`)
      if (process.platform === 'win32' && !process.env['SEM_NAVEGADOR']) spawn('cmd', ['/c', 'start', '', endereco], { detached: true, stdio: 'ignore' }).on('error', () => {}).unref()
    })
    s.on('error', (e: NodeJS.ErrnoException) => { console.error(e.code === 'EADDRINUSE' ? `O teste já está aberto em http://127.0.0.1:${porta}/` : e.message); process.exit(1) })
  }
}
