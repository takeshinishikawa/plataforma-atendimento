// Tira dados pessoais antes de o texto chegar ao modelo. Endereço em texto livre é o ponto fraco: não tem formato fixo.
const TROCAS: [RegExp, string][] = [
  [/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[e-mail]'],
  [/\b(?:\d[ -]?){13,19}\b/g, '[cartão]'],
  [/\b\d{2}\.?\d{3}\.?\d{3}\/\d{4}-?\d{2}\b/g, '[CNPJ]'],
  [/\b\d{3}[. ]?\d{3}[. ]?\d{3}[- ]?\d{2}\b/g, '[CPF]'],
  [/\b(rg)(\W{1,3}(?:[ée] )?)\d[\d.]{4,11}-?[\dx]?\b/gi, '$1$2[RG]'],
  [/\b(cep)(\W{1,3}(?:[ée] )?)\d{5}-?\d{3}\b/gi, '$1$2[CEP]'],
  [/(?:\+?55\s?)?\(?\b\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\b/g, '[telefone]'],
  [/\b\d{5}-\d{3}\b/g, '[CEP]'],
  [/\b(?:[Rr]ua|[Aa]v(?:enida|\.)|[Tt]ravessa|[Aa]lameda|[Rr]odovia|[Pp]ra[çc]a)\s+[^,.\n]{2,50}(?:,\s*(?:n[ºo.]*\s*)?\d+)?/g, '[endereço]'],
]

export function tirarDadosPessoais(texto: string): string {
  return TROCAS.reduce((t, [padrao, troca]) => t.replace(padrao, troca), texto)
}
