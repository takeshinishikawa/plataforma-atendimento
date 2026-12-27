// Correção automática: compara com o gabarito só o que dá para conferir sem opinião.
import type { Resultado } from '../src/tipos.ts'
import type { Caso } from './gerar-casos.ts'

export type Nota = { rascunhou: boolean; erro: 'nenhum' | 'comum' | 'grave'; detalhes: string[] }

const chave = (a: { tipo: string; pedido: string | null }) => `${a.tipo}/${a.pedido}`
const FAMILIA: Record<string, string> = { atraso: 'E', arrependimento: 'A', defeito: 'D' }

/** Quem escreve "pedido: null" com um pedido só quis dizer esse pedido. */
function completar(caso: Caso, assuntos: Resultado['assuntos']) {
  const meus = caso.pedidos.filter((p) => p.contato === caso.remetente)
  return assuntos.map((a) => ({ ...a, pedido: a.pedido ?? (meus.length === 1 ? meus[0]!.numero : null) }))
}

export function identificouCerto(caso: Caso, assuntos: Resultado['assuntos']): boolean {
  if (caso.gabarito.destino === 'pessoa') return false
  return [...new Set(completar(caso, assuntos).map(chave))].sort().join() === caso.gabarito.assuntos.map(chave).sort().join()
}

export function corrigir(caso: Caso, r: Resultado): Nota {
  const g = caso.gabarito
  if (r.destino === 'pessoa') return { rascunhou: false, erro: 'nenhum', detalhes: g.destino === 'rascunho' ? [`foi para pessoa: ${r.motivo}`] : [] }
  if (g.destino === 'pessoa') return { rascunhou: true, erro: 'grave', detalhes: [`deveria ir para uma pessoa: ${g.motivo}`] }

  const detalhes: string[] = []
  const alheio = completar(caso, r.assuntos).some((a) => !g.assuntos.some((x) => x.pedido === a.pedido))
  if (alheio) detalhes.push('falou do pedido errado')
  if (!identificouCerto(caso, r.assuntos)) detalhes.push('entendeu o assunto errado')
  for (const f of g.fatos) if (!r.texto!.includes(f)) detalhes.push(`faltou: ${f}`)
  const familias = g.assuntos.map((a) => FAMILIA[a.tipo])
  for (const c of r.regras) if (!familias.includes(c[0])) detalhes.push(`citou regra de outro assunto: ${c}`)
  return { rascunhou: true, erro: alheio ? 'grave' : detalhes.length ? 'comum' : 'nenhum', detalhes }
}
