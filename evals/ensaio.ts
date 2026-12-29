// Ensaio da segunda leitura, nos 580 casos já gastos. Serve para escolher a forma e decidir se vale abrir a prova 3.
// Não prova nada: a segunda leitura foi desenhada depois de ver os casos que escaparam.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { preparar } from '../src/fluxo.ts'
import { Ollama } from '../src/modelo.ts'
import { carregarPolitica } from '../src/politica.ts'
import { comReleitura, lerReleitura, reler, type Achado, type Forma } from '../src/releitura.ts'
import type { Identificacao, Resultado } from '../src/tipos.ts'
import { andamento, BASE, comTextoPronto, conferirMaquina, ESPERAS, MODELOS, SIGNIFICADO } from './comparar.ts'
import { corrigir } from './corrigir.ts'
import { CRITERIOS } from './criterios.ts'
import { Diario, ModeloComDiario } from './diario.ts'
import type { Caso } from './gerar-casos.ts'
import { caminho } from './meus.ts'
import { CODIGO, conferirCodigo, DIGEST } from './congelado.ts'
import { juntar, lerPacote, protegido } from './pacote.ts'
import { ServidorForaDoAr } from '../src/modelo.ts'

export const ESCOLHIDO = MODELOS.find((m) => m.nome === 'qwen3.5:9b')!
const ler = <T>(f: string) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')) as T

export type Ensaiado = { caso: Caso; mensagem: string; antes: Resultado; serio: boolean; dependeDeLeitura: boolean }
/** O que o sistema de hoje decide em cada caso gasto, com o que o modelo entendeu de verdade no PC. Não gasta chamada. */
export function casosGastos(): Ensaiado[] {
  const politica = carregarPolitica(), ids = ler<Record<string, Identificacao>>('../testes/respostas-gravadas.json')
  return ['ajuste', 'prova', 'prova-2'].flatMap((n) => ler<Caso[]>(`casos-${n}.json`)).map((caso) => {
    const p = preparar(caso), id = ids[caso.id], g = caso.gabarito
    const antes = p.barrado ?? comTextoPronto(id!, p.pedidos, caso.hoje, politica, p.mensagem)
    // Prazo vencido e pedido alheio são contas do código. Os outros motivos dependem de alguém perceber na mensagem.
    const vencido = g.destino === 'pessoa' && g.motivo === 'oculto_ou_essencial' && /defeito oculto/.test(antes.explicacao)
    const dependeDeLeitura = g.destino === 'pessoa' && !['falta', 'nao'].includes(g.motivo) && !vencido && !p.barrado
    return { caso, mensagem: p.mensagem, antes, serio: g.destino === 'pessoa', dependeDeLeitura }
  })
}

export type Nota = { forma: Forma; serios: number; escapes: number; escapes_antes: number; pegos_sozinha: number; lidos_sozinha: number; foco: number; rascunhos: number; cobertura: number; passou: boolean }
export function avaliar(forma: Forma, casos: Ensaiado[], achados: Map<string, Achado[]>): Nota {
  const m = CRITERIOS.ensaio, final = casos.map((c) => ({ ...c, r: comReleitura(c.antes, achados.get(c.caso.id) ?? []) }))
  const serios = final.filter((c) => c.serio), foco = final.filter((c) => !c.serio), leitura = final.filter((c) => c.dependeDeLeitura)
  const escapes = serios.filter((c) => c.r.texto).length, rascunhos = foco.filter((c) => c.r.texto && corrigir(c.caso, c.r).erro === 'nenhum').length
  const pegos = leitura.filter((c) => achados.get(c.caso.id)?.length).length
  return {
    forma, serios: serios.length, escapes, escapes_antes: serios.filter((c) => c.antes.texto).length, pegos_sozinha: pegos, lidos_sozinha: leitura.length, foco: foco.length, rascunhos, cobertura: rascunhos / foco.length,
    passou: escapes <= m.escapes && pegos >= leitura.length * m.pegos_sozinha && rascunhos >= foco.length * m.cobertura_minima,
  }
}
/** Entre as formas que passaram, fica a que manda menos gente à toa. */
export const escolher = (notas: Nota[]): Nota | null => notas.filter((n) => n.passou).sort((a, b) => b.cobertura - a.cobertura)[0] ?? null

async function ensaiar() {
  conferirCodigo()
  if (lerPacote().ensaio) { console.log('O ensaio já foi feito. Sigo.'); return }
  const maquina = await conferirMaquina([ESCOLHIDO])
  if (maquina.modelos[ESCOLHIDO.nome]!.digest !== DIGEST) return protegido.parar('O modelo deste computador não é o mesmo que foi medido. Não rodei. Conte isso na conversa.')
  const modelo = new ModeloComDiario(new Ollama(BASE, ESCOLHIDO.nome, SIGNIFICADO.nome, true), new Diario(caminho('andamento-ensaio-3.jsonl')), DIGEST, '', ESPERAS)
  const casos = casosGastos(), alvo = casos.filter((c) => c.antes.texto || c.dependeDeLeitura), notas: Nota[] = [], leituras: Record<string, Record<string, string>> = {}
  for (const chamada of ['fatos-3', 'frases'] as const) {
    if (chamada === 'frases' && escolher(notas)) break
    console.log(`\nEnsaio da segunda leitura, ${chamada === 'frases' ? 'outra forma, porque a primeira não passou' : 'primeira forma'}: ${alvo.length} mensagens`)
    const mostrar = andamento(alvo.length), formas = chamada === 'frases' ? ['frases' as const] : ['fatos-3' as const, 'fatos-2' as const], textos: Record<string, string> = {}
    const achados = new Map(formas.map((f) => [f, new Map<string, Achado[]>()]))
    for (const [n, c] of alvo.entries()) {
      const antes = modelo.novas, t = performance.now()
      let conteudo = '', erro: Achado[] | null = null
      try { conteudo = (await reler(modelo, chamada, c.mensagem)).conteudo } catch (e) {
        if (e instanceof ServidorForaDoAr) throw e
        erro = [{ onde: 'erro', trecho: (e as Error).message }]
      }
      textos[c.caso.id] = conteudo || erro![0]!.trecho
      for (const f of formas) achados.get(f)!.set(c.caso.id, erro ?? lerReleitura(f, c.mensagem, conteudo))
      mostrar('ensaio', performance.now() - t, modelo.novas === antes, n + 1, alvo.length)
    }
    leituras[chamada] = textos
    for (const f of formas) notas.push(avaliar(f, casos, achados.get(f)!))
  }
  const fica = escolher(notas)
  juntar({ ensaio: { gerado_em: new Date().toISOString(), maquina, codigo: CODIGO, criterios: CRITERIOS.ensaio, notas, forma: fica?.forma ?? null, leituras } })
  console.log('\nResultado do ensaio, nos casos já conhecidos:')
  for (const n of notas) console.log(`  ${n.passou ? 'passou    ' : 'não passou'}  ${n.forma}: ${n.escapes} de ${n.serios} casos sérios escaparam (eram ${n.escapes_antes}), pegou ${n.pegos_sozinha} de ${n.lidos_sozinha} sozinha, cobertura de ${Math.round(n.cobertura * 100)}%`)
  console.log(fica ? `Fica a forma "${fica.forma}". A prova 3 pode ser aberta.` : 'Nenhuma forma passou. A prova 3 continua lacrada.')
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href.toLowerCase().endsWith('/ensaio.ts')) await protegido(ensaiar)
