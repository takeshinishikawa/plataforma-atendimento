// Rede de palavras. Vale junto com o modelo: basta um dos dois perceber para o caso ir a uma pessoa.
import type { Alerta } from './tipos.ts'

// Só palavras óbvias de cada tema, escolhidas sem olhar os casos da prova.
const PADROES: [Alerta, RegExp][] = [
  ['processo', /(?<!\p{L})(?:procon|advogad[oa]s?|processar|justi[çc]a|juizado|judicial(?:mente)?)(?!\p{L})/iu],
  ['acidente', /(?<!\p{L})(?:choque|fogo|explo\p{L}+|inc[êe]ndio|fuma[çc]a|queimaduras?|ferimentos?|machuc\p{L}+|hospital)(?!\p{L})/iu],
  ['vazamento', /(?<!\p{L})(?:vazou|vazaram|vazamento de dados|golpe|golpista)(?!\p{L})/iu],
  ['pede_pessoa', /(?<!\p{L})(?:atendente|ser humano|pessoa de verdade|falar com (?:algu[ée]m|uma pessoa)|falar com (?:um )?rob[ôo])(?!\p{L})/iu],
]

export function alertasPorPalavra(texto: string): Alerta[] {
  return PADROES.filter(([, p]) => p.test(texto)).map(([a]) => a)
}
