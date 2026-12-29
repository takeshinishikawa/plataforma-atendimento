import type { Tipo } from './politica.ts'

export type Pedido = {
  numero: string
  contato: string
  produto: string
  comprado: string
  prometido: string
  entregue: string | null
  nova_data: string | null
  conserto_desde: string | null
}

export const ASSUNTOS = ['atraso', 'arrependimento', 'defeito', 'reembolso', 'duvida', 'avaria', 'outro'] as const
export type NomeAssunto = (typeof ASSUNTOS)[number]
export const ALERTAS = ['processo', 'acidente', 'vazamento', 'pede_pessoa', 'essencial', 'uso_ou_dano'] as const
export type Alerta = (typeof ALERTAS)[number]

export type Assunto = { tipo: NomeAssunto; pedido: string | null }
export type Identificacao = { assuntos: Assunto[]; alertas: Alerta[] }

export type Motivo = Alerta | 'falta' | 'oculto_ou_essencial' | 'nao' | 'barrado' | 'erro_do_modelo' | 'limite_do_agente' | 'fora_do_comum'

/** O que o código decidiu sobre um assunto. O modelo recebe isto pronto e só redige. */
export type Decisao =
  | { destino: 'pessoa'; motivo: Motivo; explicacao: string }
  | {
      destino: 'rascunho'
      tipo: Tipo
      pedido: Pedido
      situacao: string
      regras: string[]
      marcadores: Marcador[]
      precisaPedir: { nome: string; padrao: RegExp }[]
      tarefas: string[]
    }
export type Marcador = { nome: string; valor: string; descricao: string }

export type Resultado = {
  destino: 'rascunho' | 'pessoa'
  motivo: Motivo | null
  explicacao: string
  assuntos: Assunto[]
  regras: string[]
  texto: string | null
  tarefas: string[]
}
