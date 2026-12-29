// Peças trocáveis. O núcleo conhece só estas listas de operações, nunca o nome de um sistema.
import { readFileSync } from 'node:fs'
import type { Caso } from '../evals/gerar-casos.ts'
import { tirarDadosPessoais } from '../src/dados-pessoais.ts'
import { somarDias, diasEntre } from '../src/datas.ts'
import { lerIdentificacao, pedirIdentificacao } from '../src/identificar.ts'
import type { Modelo } from '../src/modelo.ts'
import { reler, type Achado, type Forma } from '../src/releitura.ts'
import type { Identificacao, Pedido } from '../src/tipos.ts'

export type CasoExterno = { externo: string; remetente: string; recebido: string; mensagem: string }
export type Aprovacao = { texto: string; por: string; chave: string }
/** O sistema de chamados disse não, com clareza. Qualquer outro erro conta como dúvida. */
export class EnvioRecusado extends Error {}

export interface Chamados {
  novos(): Promise<CasoExterno[]>
  anotar(externo: string, nota: string): Promise<void>
  /** Recusa sem o nome de quem aprovou. A chave repetida não envia de novo. */
  enviar(externo: string, a: Aprovacao): Promise<void>
}
export interface Pedidos { doCliente(contato: string): Promise<Pedido[]> }
export interface Entendimento {
  readonly nome: string
  entender(mensagem: string, pedidos: Pedido[]): Promise<Identificacao>
  /** A segunda leitura. As respostas gravadas não a têm, e as telas avisam isso. */
  estranhar?(mensagem: string): Promise<Achado[]>
}

export class ChamadosSimulado implements Chamados {
  readonly enviados: { externo: string; texto: string; por: string; chave: string }[] = []
  readonly notas: { externo: string; nota: string }[] = []
  falha: 'nenhuma' | 'incerto' | 'recusado' = 'nenhuma'
  fila: CasoExterno[]
  constructor(fila: CasoExterno[]) { this.fila = fila }
  async novos() { return this.fila }
  async anotar(externo: string, nota: string) { this.notas.push({ externo, nota }) }
  async enviar(externo: string, a: Aprovacao) {
    if (!a.por.trim()) throw new EnvioRecusado('Falta o nome de quem aprovou.')
    if (this.falha === 'recusado') throw new EnvioRecusado('O sistema de chamados recusou o envio.')
    if (!this.enviados.some((e) => e.chave === a.chave)) this.enviados.push({ externo, ...a })
    if (this.falha === 'incerto') throw new Error('O sistema de chamados não confirmou o envio.')
  }
}
export class PedidosSimulado implements Pedidos {
  readonly #todos: Pedido[]
  constructor(todos: Pedido[]) { this.#todos = todos }
  async doCliente(contato: string) { return this.#todos.filter((p) => p.contato === contato) }
}

/** Usa o que o Qwen 3.5 9B respondeu de verdade nos casos de teste. Serve para mostrar as telas sem placa de vídeo. */
export class EntendimentoGravado implements Entendimento {
  readonly nome = 'respostas gravadas do qwen3.5:9b, sem a segunda leitura'
  readonly #ids: Map<string, Identificacao>
  constructor(exemplos: Exemplo[]) { this.#ids = new Map(exemplos.flatMap((e) => e.id ? [[tirarDadosPessoais(e.caso.mensagem), e.id]] : [])) }
  async entender(mensagem: string): Promise<Identificacao> {
    const id = this.#ids.get(mensagem)
    if (!id) throw new Error('Não há resposta gravada para esta mensagem.')
    return id
  }
}
export class EntendimentoModelo implements Entendimento {
  readonly nome: string
  readonly #modelo: Pick<Modelo, 'responder'>
  readonly #forma: Forma
  constructor(nome: string, modelo: Pick<Modelo, 'responder'>, forma: Forma = 'fatos-3') { this.nome = nome; this.#modelo = modelo; this.#forma = forma }
  async estranhar(mensagem: string) { return (await reler(this.#modelo, this.#forma, mensagem)).achados }
  async entender(mensagem: string, pedidos: Pedido[]) {
    const p = pedirIdentificacao(mensagem, pedidos)
    return lerIdentificacao((await this.#modelo.responder(p.mensagens, p.esquema)).conteudo, pedidos)
  }
}

export type Exemplo = { caso: Caso; id: Identificacao | null }
/** Casos já gastos como prova. Nunca os da prova lacrada. */
export function exemplos(): Exemplo[] {
  const ler = (f: string) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'))
  const ids = ler('../testes/respostas-gravadas.json') as Record<string, Identificacao>
  return ['ajuste', 'prova'].flatMap((n) => ler(`../evals/casos-${n}.json`) as Caso[]).map((caso) => ({ caso, id: ids[caso.id] ?? null }))
}

/** Uma fila de demonstração, com as datas trazidas para perto de hoje. Um caso de cada tipo. */
export function demonstracao(todos: Exemplo[], hoje: string) {
  const tipo = (c: Caso) => c.gabarito.destino === 'pessoa' ? `pessoa ${c.gabarito.motivo}` : `${c.grupo} ${c.gabarito.regras.join()}`
  const vistos = new Set<string>()
  const um = todos.filter((e) => e.caso.conjunto === 'prova' && !vistos.has(tipo(e.caso)) && vistos.add(tipo(e.caso)))
  const escolhidos = [...um.filter((e) => e.caso.gabarito.destino === 'pessoa'), ...um.filter((e) => e.caso.gabarito.destino === 'rascunho')].slice(0, 24)
  const fila: CasoExterno[] = [], pedidos: Pedido[] = []
  escolhidos.forEach(({ caso: c }, i) => {
    const recebido = somarDias(hoje, -(i % 5)), passo = diasEntre(c.hoje, recebido)
    const mover = (d: string | null) => d ? somarDias(d, passo) : null
    fila.push({ externo: `DEMO-${c.id}`, remetente: c.remetente, recebido: `${recebido}T1${i % 9}:15:00.000Z`, mensagem: c.mensagem })
    pedidos.push(...c.pedidos.map((p) => ({ ...p, comprado: mover(p.comprado)!, prometido: mover(p.prometido)!, entregue: mover(p.entregue), nova_data: mover(p.nova_data), conserto_desde: mover(p.conserto_desde) })))
  })
  return { fila, pedidos }
}
