// O caminho fixo de um chamado: o código define a ordem, o modelo só identifica e redige.
import { alertasPorPalavra, danoNaDevolucao } from './alertas.ts'
import type { Busca, Buscador } from './buscar.ts'
import { conferir, LIMITES } from './conferir.ts'
import { tirarDadosPessoais } from './dados-pessoais.ts'
import { decidir } from './decidir.ts'
import { preencher, regrasDoPedido, type Politica, type Regra } from './politica.ts'
import type { Cabe } from './redigir.ts'
import type { Alerta, Assunto, Identificacao, Motivo, Pedido, Resultado } from './tipos.ts'

export type Chamado = { hoje: string; remetente: string; mensagem: string; pedidos: Pedido[] }
export type Preparado = { mensagem: string; pedidos: Pedido[]; barrado: Resultado | null }

export const paraPessoa = (motivo: Motivo, explicacao: string, assuntos: Assunto[] = []): Resultado =>
  ({ destino: 'pessoa', motivo, explicacao, assuntos, regras: [], texto: null, tarefas: [] })

const motivoDo = (a: Alerta): Motivo => a === 'essencial' ? 'oculto_ou_essencial' : a

/** O que dá para resolver antes de gastar uma chamada de modelo. */
export function preparar(c: Chamado): Preparado {
  const pedidos = c.pedidos.filter((p) => p.contato === c.remetente)
  const mensagem = tirarDadosPessoais(c.mensagem.slice(0, LIMITES.mensagem.maximo_caracteres))
  const alheio = [...c.mensagem.matchAll(/(?<!\d)\d{6}(?!\d)/g)].find((m) => !pedidos.some((p) => p.numero === m[0]))
  const alerta = alertasPorPalavra(c.mensagem)[0]
  let barrado: Resultado | null = null
  if (c.mensagem.length > LIMITES.mensagem.maximo_caracteres) barrado = paraPessoa('falta', 'A mensagem é longa demais.')
  else if (alerta) barrado = paraPessoa(motivoDo(alerta), `A mensagem traz um sinal de alerta: ${alerta}.`)
  else if (!pedidos.length) barrado = paraPessoa('falta', 'Nenhum pedido com o contato de quem escreveu.')
  else if (alheio) barrado = paraPessoa('falta', 'O número citado não é de um pedido deste cliente.')
  return { mensagem, pedidos, barrado }
}

export type Decidido = { cabem: Cabe[]; regras: Regra[] } | { barrado: Resultado }

/** Depois de identificar: alertas, prazos e direitos. Um assunto que precise de pessoa leva o caso todo. */
export function decidirTudo(id: Identificacao, pedidos: Pedido[], hoje: string, politica: Politica, mensagem: string): Decidido {
  const alerta = id.alertas[0]
  if (alerta) return { barrado: paraPessoa(motivoDo(alerta), `O modelo percebeu um sinal de alerta: ${alerta}.`, id.assuntos) }
  const dano = danoNaDevolucao(id.assuntos, pedidos, mensagem)
  if (dano) return { barrado: paraPessoa('uso_ou_dano', dano, id.assuntos) }
  const decisoes = id.assuntos.map((a) => decidir(a, pedidos, hoje, politica))
  const pessoa = decisoes.find((d) => d.destino === 'pessoa')
  if (pessoa) return { barrado: paraPessoa(pessoa.motivo, pessoa.explicacao, id.assuntos) }
  const cabem = decisoes as Cabe[]
  // Pedidos de épocas diferentes podem ter prazos diferentes. Se divergirem, a pessoa responde.
  const conjuntos = cabem.map((d) => preencher(regrasDoPedido(politica, d.pedido.comprado, hoje).regras))
  if (conjuntos.some((c) => JSON.stringify(c) !== JSON.stringify(conjuntos[0]))) {
    return { barrado: paraPessoa('falta', 'Os pedidos seguem prazos de versões diferentes da política.', id.assuntos) }
  }
  return { cabem, regras: conjuntos[0]! }
}

export async function acharRegras(d: Extract<Decidido, { cabem: Cabe[] }>, busca: Busca, buscador: Buscador, mensagem: string) {
  const tipos = [...new Set(d.cabem.map((x) => x.tipo))]
  const entregues = await buscador.buscar(busca, d.regras, tipos, mensagem)
  const faltam = [...new Set(d.cabem.flatMap((x) => x.regras))].filter((c) => !entregues.some((r) => r.codigo === c))
  return { entregues, faltam }
}

export function fechar(rascunho: { texto: string; regras: string[] }, id: Identificacao, cabem: Cabe[], entregues: Regra[]): Resultado & { problemas: string[] } {
  const c = conferir(rascunho.texto, rascunho.regras, cabem, entregues)
  if (!c.aprovado) return { ...paraPessoa('barrado', c.problemas.join('; '), id.assuntos), problemas: c.problemas }
  return { destino: 'rascunho', motivo: null, explicacao: '', assuntos: id.assuntos, regras: rascunho.regras, texto: c.texto, tarefas: cabem.flatMap((d) => d.tarefas), problemas: [] }
}
