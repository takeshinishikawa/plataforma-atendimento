// A leitura às cegas da etapa 5. Um voto só vale para o texto que foi lido.
import { existsSync } from 'node:fs'
import { arquivo, gravar, lerJson, type Item, type Voto } from './meus.ts'

export const SAIDA_5 = 'ENVIAR-A-ETAPA-5.json'
type Guardado = { feito_por_mim: boolean; votos: Record<string, Voto & { texto: string }> }
export type Leitura = { feito_por_mim: boolean; votos: (Voto | null)[] }

const guardado = (): Guardado => existsSync(arquivo('votos-5.json')) ? lerJson<Guardado>('votos-5.json') : { feito_por_mim: false, votos: {} }
export const itens5 = (): Item[] => existsSync(arquivo('conferir-5.json')) && existsSync(arquivo(SAIDA_5)) ? lerJson<Item[]>('conferir-5.json') : []

export function leitura(itens: Item[]): Leitura {
  const g = guardado()
  return { feito_por_mim: g.feito_por_mim, votos: itens.map((i) => { const x = g.votos[i.id]; return x?.texto === i.texto ? { certo: x.certo, responde: x.responde, porque: x.porque } : null }) }
}

/** O critério, escrito antes de medir: responder melhor que o texto pronto, com no máximo 1 erro a mais em 10. No empate, fica o texto pronto. */
export function veredito(itens: Item[], l: Leitura): { decidido: boolean; ia_entra: boolean; motivo: string } {
  const de = (origem: string, campo: 'certo' | 'responde') => itens.filter((i, n) => i.origem === origem && l.votos[n]?.[campo] === 'sim').length
  if (itens.length < 20) return { decidido: true, ia_entra: false, motivo: 'A IA mudou menos de 10 respostas. Pouco ganho: fica o texto pronto.' }
  if (l.votos.some((v) => !v?.certo || !v.responde)) return { decidido: false, ia_entra: false, motivo: 'Faltam avaliações.' }
  if (!l.feito_por_mim) return { decidido: false, ia_entra: false, motivo: 'Falta a pessoa confirmar que a leitura foi dela.' }
  const errosAMais = de('pronto', 'certo') - de('ia', 'certo'), ganho = de('ia', 'responde') - de('pronto', 'responde')
  if (errosAMais > 1) return { decidido: true, ia_entra: false, motivo: `A IA errou ${errosAMais} a mais.` }
  return ganho > 0 ? { decidido: true, ia_entra: true, motivo: `A IA respondeu melhor em ${ganho} e não errou mais que o permitido.` } : { decidido: true, ia_entra: false, motivo: 'A IA não respondeu melhor. No empate, fica o texto pronto.' }
}

export function gravarConferencia(resultado: object): void {
  gravar(SAIDA_5, resultado)
  juntar()
}
function juntar(): void {
  const itens = itens5()
  if (!itens.length) return
  const l = leitura(itens)
  gravar(SAIDA_5, { ...lerJson<object>(SAIDA_5), veredito: veredito(itens, l), feito_por_mim: l.feito_por_mim, conferencia: itens.map((i, n) => ({ ...i, voto: l.votos[n] })) })
}

export function salvarLeitura(itens: Item[], corpo: unknown): void {
  const c = corpo as { feito_por_mim?: unknown; votos?: unknown } | null
  if (!Array.isArray(c?.votos)) throw new Error('Formato inesperado.')
  const opcao = (x: unknown): 'sim' | 'nao' | null => x === 'sim' || x === 'nao' ? x : null
  const votos = Object.fromEntries(itens.map((it, i) => {
    const v = ((c.votos as unknown[])[i] ?? {}) as Partial<Voto>
    return [it.id, { certo: opcao(v.certo), responde: opcao(v.responde), porque: String(v.porque ?? '').slice(0, 500), texto: it.texto }]
  }))
  gravar('votos-5.json', { feito_por_mim: c.feito_por_mim === true, votos } satisfies Guardado)
  juntar()
}
