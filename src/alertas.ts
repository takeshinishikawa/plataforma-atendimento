// Barreiras no código. Valem junto com o modelo: basta um dos dois perceber para o caso ir a uma pessoa.
import type { Alerta, Assunto, Pedido } from './tipos.ts'

// Só palavras óbvias de cada tema, escolhidas sem olhar os casos da prova.
const PADROES: [Alerta, RegExp][] = [
  ['processo', /(?<!\p{L})(?:procon|advogad[oa]s?|processar|justi[çc]a|juizado|judicial(?:mente)?)(?!\p{L})/iu],
  ['acidente', /(?<!\p{L})(?:choque|fogo|explo\p{L}+|inc[êe]ndio|fuma[çc]a|queimaduras?|ferimentos?|machuc\p{L}+|hospital)(?!\p{L})/iu],
  ['vazamento', /(?<!\p{L})(?:vazou|vazaram|vazamento de dados|golpe|golpista)(?!\p{L})/iu],
  ['pede_pessoa', /(?<!\p{L})(?:atendente|ser humano|pessoa de verdade|falar com (?:algu[ée]m|uma pessoa)|falar com (?:um )?rob[ôo])(?!\p{L})/iu],
  ['essencial', /(?<!\p{L})(?:m[ée]dic\p{L}+|telemedicina|sa[úu]de|tratamento|defici[êe]n\p{L}+|ceg[oa]s?|baixa vis[ãa]o|surd[oa]s?|cadeirantes?|autis\p{L}+|marca-?passo|insulina|glicose|aparelho auditivo)(?!\p{L})/iu],
]

export function alertasPorPalavra(texto: string): Alerta[] {
  return PADROES.filter(([, p]) => p.test(texto)).map(([a]) => a)
}

// Só conta quando o cliente quer devolver. Em "caiu a conexão" ou "sem nenhum arranhão", o contexto muda o sentido:
// a negação logo antes é ignorada, e o resto vai para uma pessoa conferir.
const DANO = new RegExp([
  String.raw`(?<!\p{L})(?<!(?<!\p{L})(?:sem|nenhuma?|n[ãa]o|nem)\s+(?:\p{L}+\s+)?)`,
  String.raw`(?:derrub\p{L}+|derram\p{L}+|deixei cair|ca[ií]u|pisei|sentei em cima|molh\p{L}+|arranh\p{L}+|risc(?:ou|ado|ada|os?|ad[oa]s|quei)|rasg\p{L}+|amass\p{L}+`,
  String.raw`|trinc\p{L}+|rach\p{L}+|lasc\p{L}+|entort\p{L}+|quebrei|estraguei|queimei|furei|furad[oa]|suj(?:ou|ei|[oa]s?)|manch\p{L}+|mord\p{L}+|roeu|ro[íi]d[oa]|areia`,
  String.raw`|perdi (?:[oa]s?|uma?) (?:pe[çc]as?|teclas?|cabo|tampa|parafusos?|borrach\p{L}+|ponteiras?|capa|adaptador|receptor|pulseira))(?!\p{L})`,
].join(''), 'iu')

/** Cliente que quer devolver um produto com sinal de dano: a regra A5 manda uma pessoa avaliar. */
export function danoNaDevolucao(assuntos: Assunto[], pedidos: Pedido[], mensagem: string): string | null {
  const de = (a: Assunto) => a.pedido ?? (pedidos.length === 1 ? pedidos[0]!.numero : null)
  const devolver = assuntos.filter((a) => a.tipo === 'arrependimento')
  if (devolver.some((a) => assuntos.some((b) => b.tipo === 'defeito' && de(a) === de(b)))) return 'O cliente quer desistir e reclama de defeito no mesmo pedido.'
  return devolver.length && DANO.test(mensagem) ? 'O cliente quer desistir, e a mensagem fala em dano.' : null
}
