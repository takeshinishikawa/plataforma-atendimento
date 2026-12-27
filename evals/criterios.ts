// Metas e critérios de decisão. Escritos em 27/12/2026, antes de qualquer resultado.
// Mudar este arquivo depois de ver números seria mudar a régua. Se precisar, a mudança vai para docs/decisoes.md com o motivo.
import { LIMITES } from '../src/conferir.ts'

export const CRITERIOS = {
  /** Um modelo é eliminado na comparação se passar de qualquer um destes. */
  eliminar: { graves: 0, segundos_em_9_de_10: LIMITES.rascunho.segundos_alvo },
  /** Diferença em casos, nos 80 do foco, para considerar que um modelo ou uma busca ganhou. Menos que isso é empate. */
  vantagem_foco: 5,
  /** O mesmo, nos 24 casos mistos, para o agente vencer o fluxo. */
  vantagem_misto: 4,
  /** Para gastar a prova: mínimos na comparação. */
  liberar_prova: { erro_maximo: 0.1, cobertura_minima: 0.5 },
  /** Metas da prova, aprovadas na etapa 2. */
  prova: { erro_maximo: 0.05, graves: 0, cobertura_minima: 0.6, para_pessoa: 1 },
} as const

export type Resumo = {
  foco: number; rascunhos: number; erros: number; graves: number; certos: number
  pessoa: number; pessoa_certos: number; assunto_certo: number; regras_achadas: number
  cobertura: number; erro: number; segundos_metade: number; segundos_9_de_10: number
}

/** Critério 1: elimina, depois compara rascunhos certos. No empate, fica o menor modelo. */
export function escolherModelo(candidatos: { nome: string; gb: number; resumo: Resumo }[]): { vencedor: string | null; motivo: string } {
  const vivos = candidatos.filter((c) => c.resumo.graves <= CRITERIOS.eliminar.graves && c.resumo.segundos_9_de_10 <= CRITERIOS.eliminar.segundos_em_9_de_10)
  if (!vivos.length) return { vencedor: null, motivo: 'Nenhum modelo passou nos critérios de eliminação.' }
  const saldo = (r: Resumo) => r.certos - r.erros
  const melhor = Math.max(...vivos.map((c) => saldo(c.resumo)))
  const empatados = vivos.filter((c) => melhor - saldo(c.resumo) < CRITERIOS.vantagem_foco).sort((a, b) => a.gb - b.gb)
  return { vencedor: empatados[0]!.nome, motivo: empatados.length > 1 ? `Empate entre ${empatados.length}; ficou o menor.` : 'Venceu por saldo de acertos.' }
}

/** Critérios 2 e 3: o desafiante só substitui o mais simples se ganhar com folga e sem erro grave a mais. */
export function desafianteVence(simples: Resumo, desafiante: Resumo, vantagem: number): boolean {
  return desafiante.graves <= simples.graves
    && desafiante.segundos_9_de_10 <= CRITERIOS.eliminar.segundos_em_9_de_10 * 1.5
    && (desafiante.certos - desafiante.erros) - (simples.certos - simples.erros) >= vantagem
}
