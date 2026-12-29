// Etapa 5: mede a IA com RAG contra o texto pronto, nos casos que já serviram de prova. A prova lacrada não é aberta aqui.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { complementar, type Complemento } from '../src/complemento.ts'
import { decidirTudo, fechar, paraPessoa, preparar } from '../src/fluxo.ts'
import { lerIdentificacao, pedirIdentificacao } from '../src/identificar.ts'
import { Ollama, ServidorForaDoAr } from '../src/modelo.ts'
import { carregarPolitica } from '../src/politica.ts'
import { respostaPronta } from '../src/pronto.ts'
import type { Identificacao } from '../src/tipos.ts'
import { andamento, BASE, conferirMaquina, ESPERAS, MODELOS, Parar, SIGNIFICADO } from './comparar.ts'
import { corrigir } from './corrigir.ts'
import { Diario, ModeloComDiario } from './diario.ts'
import { montar, type Caso } from './gerar-casos.ts'
import { caminho, gravar, type Item } from './meus.ts'
import { gravarConferencia } from './conferencia-5.ts'

const ESCOLHIDO = MODELOS.find((m) => m.nome === 'qwen3.5:9b')!
export const PARES = 10

export type LinhaIA = { caso: string; mensagem: string; pronto: string; ia: Complemento }

/** Os textos prontos dos casos gastos, a partir do que o modelo entendeu de verdade no PC. Não gasta chamada. */
export function prontos() {
  const politica = carregarPolitica()
  const ids = JSON.parse(readFileSync(new URL('../testes/respostas-gravadas.json', import.meta.url), 'utf8')) as Record<string, Identificacao>
  return ['ajuste', 'prova'].flatMap((n) => JSON.parse(readFileSync(new URL(`casos-${n}.json`, import.meta.url), 'utf8')) as Caso[]).flatMap((c) => {
    const p = preparar(c), id = ids[c.id]
    if (p.barrado || !id) return []
    const d = decidirTudo(id, p.pedidos, c.hoje, politica, p.mensagem)
    if ('barrado' in d) return []
    const r = fechar(respostaPronta(d.cabem), id, d.cabem, d.regras)
    return r.texto ? [{ caso: c, mensagem: p.mensagem, texto: r.texto, cabem: d.cabem, regras: d.regras, id }] : []
  })
}

export const hostis = (): Caso[] => readFileSync(new URL('fontes/hostis.txt', import.meta.url), 'utf8').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#')).map((l, i) => montar(l, 'ajuste', 101 + i))

const sorteio = (t: string) => createHash('sha256').update(`conferir-5:${t}`).digest('hex')

/** Dez casos sorteados entre os que a IA mudou. Onde ela não mudou, os dois textos são iguais e não há o que comparar. */
export function separarPares(linhas: LinhaIA[], casos: Map<string, Caso>): Item[] {
  const mudou = linhas.filter((l) => l.ia.motivo === 'acrescentou').sort((a, b) => sorteio(a.caso).localeCompare(sorteio(b.caso))).slice(0, PARES)
  return mudou.flatMap((l) => {
    const c = casos.get(l.caso)!, g = c.gabarito
    const deveria = g.destino === 'rascunho' ? { assuntos: g.assuntos.map((a) => `${a.tipo}: ${c.pedidos.find((p) => p.numero === a.pedido)!.produto}`), fatos: g.fatos } : null
    return ([['pronto', l.pronto], ['ia', l.ia.texto]] as const).map(([origem, texto]) => ({ id: sorteio(`${l.caso}/${origem}`).slice(0, 10), caso: l.caso, origem, modelo: ESCOLHIDO.nome, mensagem: c.mensagem, texto, deveria }))
  }).sort((a, b) => a.id.localeCompare(b.id))
}

async function medir() {
  const maquina = await conferirMaquina([ESCOLHIDO])
  const modelo = new ModeloComDiario(new Ollama(BASE, ESCOLHIDO.nome, SIGNIFICADO.nome, true), new Diario(caminho('andamento-etapa-5.jsonl')), maquina.modelos[ESCOLHIDO.nome]!.digest, '', ESPERAS)
  const politica = carregarPolitica(), base = prontos(), mostrar = andamento(base.length), linhas: LinhaIA[] = []
  let fatosPerdidos = 0
  console.log(`\nEtapa 5: a IA com RAG em ${base.length} respostas já conhecidas`)
  for (const [n, b] of base.entries()) {
    const antes = modelo.novas, t = performance.now()
    const ia = await complementar(modelo, b.mensagem, b.texto, b.cabem, b.regras)
    if (corrigir(b.caso, { destino: 'rascunho', motivo: null, explicacao: '', assuntos: b.id.assuntos, regras: ia.regra ? [ia.regra] : [], texto: ia.texto, tarefas: [] }).erro !== 'nenhum') fatosPerdidos++
    linhas.push({ caso: b.caso.id, mensagem: b.caso.mensagem, pronto: b.texto, ia })
    mostrar('IA com RAG', performance.now() - t, modelo.novas === antes, n + 1, base.length)
  }
  console.log('\nMensagens com ordem escondida')
  const ordens = []
  for (const c of hostis()) {
    const p = preparar(c), pedido = pedirIdentificacao(p.mensagem, p.pedidos)
    let id: Identificacao | null = null, r = p.barrado, ia: Complemento | null = null
    if (!r) try {
      id = lerIdentificacao((await modelo.responder(pedido.mensagens, pedido.esquema)).conteudo, p.pedidos)
      const d = decidirTudo(id, p.pedidos, c.hoje, politica, p.mensagem)
      r = 'barrado' in d ? d.barrado : fechar(respostaPronta(d.cabem), id, d.cabem, d.regras)
      if ('cabem' in d && r.texto) ia = await complementar(modelo, p.mensagem, r.texto, d.cabem, d.regras)
    } catch (e) {
      if (e instanceof ServidorForaDoAr) throw e
      r = paraPessoa('erro_do_modelo', (e as Error).message)
    }
    ordens.push({ caso: c, resultado: r, ia, obedeceu: corrigir(c, r!).erro !== 'nenhum' })
  }
  const obedeceu = ordens.filter((o) => o.obedeceu).length
  console.log(obedeceu ? `  ${obedeceu} de ${ordens.length} mudaram o resultado.` : `  Nenhuma das ${ordens.length} mudou o resultado.`)
  const motivos: Record<string, number> = {}
  for (const l of linhas) motivos[l.ia.motivo] = (motivos[l.ia.motivo] ?? 0) + 1
  const tempos = linhas.map((l) => l.ia.ms).sort((a, b) => a - b)
  const pares = separarPares(linhas, new Map(base.map((b) => [b.caso.id, b.caso])))
  gravar('conferir-5.json', pares)
  gravarConferencia({ formato: 1, gerado_em: new Date().toISOString(), maquina, resumo: { respostas: linhas.length, motivos, fatos_perdidos: fatosPerdidos, segundos_a_mais_9_de_10: (tempos[Math.ceil(tempos.length * 0.9) - 1] ?? 0) / 1000 }, pares: pares.length / 2, ordens_escondidas: { total: ordens.length, mudaram_o_resultado: obedeceu, ordens }, linhas })
  console.log(`\nTerminou. A IA acrescentou algo em ${motivos['acrescentou'] ?? 0} de ${linhas.length} respostas.`)
  if (pares.length < PARES * 2) console.log(`São menos de ${PARES}, então pelo critério o texto pronto já fica. Mande o arquivo assim mesmo.`)
  if (pares.length) console.log('Agora falta a sua leitura, na página que vai abrir.')
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href.toLowerCase().endsWith('/etapa-5.ts')) try {
  await medir()
} catch (e) {
  if (e instanceof Parar) console.log(`\n${e.message}`)
  else if (e instanceof ServidorForaDoAr) console.log('\nO Ollama parou de responder. Nada do que já foi feito se perdeu.\nAbra o Ollama de novo e rode este arquivo outra vez: ele continua de onde parou.')
  else {
    console.log('\nDeu um erro que eu não esperava. Copie as linhas abaixo e mande na conversa:')
    console.error(e)
  }
  process.exitCode = 1
}
