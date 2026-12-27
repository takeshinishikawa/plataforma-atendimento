// Tira dados pessoais antes de o texto chegar ao modelo. Endereço em texto livre é o ponto fraco: não tem formato fixo.
const TROCAS: [RegExp, string][] = [
  [/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[e-mail]'],
  [/\b(?:\d[ -]?){13,19}\b/g, '[cartão]'],
  [/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[CPF]'],
  [/(?:\+?55\s?)?\(?\b\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\b/g, '[telefone]'],
  [/\b\d{5}-\d{3}\b/g, '[CEP]'],
  [/\b(?:[Rr]ua|[Aa]v(?:enida|\.)|[Tt]ravessa|[Aa]lameda|[Rr]odovia)\s+[^,.\n]{2,50}(?:,\s*(?:n[ºo.]*\s*)?\d+)?/g, '[endereço]'],
]

export function tirarDadosPessoais(texto: string): string {
  return TROCAS.reduce((t, [padrao, troca]) => t.replace(padrao, troca), texto)
}
