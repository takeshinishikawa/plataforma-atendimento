import type { Modelo } from './modelo.ts'
import type { Regra, Tipo } from './politica.ts'

export const BUSCAS = ['tipo', 'tudo', 'significado'] as const
export type Busca = (typeof BUSCAS)[number]

const REGRAS_POR_ASSUNTO = 6

function semelhanca(a: number[], b: number[]): number {
  let soma = 0, na = 0, nb = 0
  for (let i = 0; i < a.length; i++) { soma += a[i]! * b[i]!; na += a[i]! ** 2; nb += b[i]! ** 2 }
  return na && nb ? soma / Math.sqrt(na * nb) : 0
}

export class Buscador {
  #guardados = new Map<string, number[]>()
  readonly modelo: Pick<Modelo, 'significados'>
  constructor(modelo: Pick<Modelo, 'significados'>) { this.modelo = modelo }

  async buscar(busca: Busca, regras: Regra[], tipos: Tipo[], mensagem: string): Promise<Regra[]> {
    if (busca === 'tudo') return regras
    if (busca === 'tipo') return regras.filter((r) => tipos.includes(r.tipo))
    const textos = [...regras.map((r) => `${r.titulo}. ${r.texto}`), mensagem]
    const novos = [...new Set(textos.filter((t) => !this.#guardados.has(t)))]
    if (novos.length) (await this.modelo.significados(novos)).forEach((v, i) => this.#guardados.set(novos[i]!, v))
    const alvo = this.#guardados.get(mensagem)!
    return regras
      .map((r, i) => ({ r, nota: semelhanca(alvo, this.#guardados.get(textos[i]!)!) }))
      .sort((a, b) => b.nota - a.nota).slice(0, REGRAS_POR_ASSUNTO * tipos.length).map((x) => x.r)
  }
}
