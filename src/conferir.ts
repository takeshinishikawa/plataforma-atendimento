// Última barreira antes da pessoa. Na dúvida, barra.
import { readFileSync } from 'node:fs'
import { numerar, type Cabe } from './redigir.ts'
import type { Regra } from './politica.ts'

export const LIMITES = JSON.parse(readFileSync(new URL('../config/limites.json', import.meta.url), 'utf8')) as {
  resposta: { prazo_dias: number; alerta_no_dia: number }
  mensagem: { maximo_caracteres: number }
  rascunho: { minimo_caracteres: number; maximo_caracteres: number; segundos_alvo: number }
  agente: { maximo_passos: number; maximo_segundos: number }
}

const POR_EXTENSO: Record<string, number> = {
  um: 1, uma: 1, dois: 2, duas: 2, três: 3, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10,
  quinze: 15, vinte: 20, trinta: 30, quarenta: 40, sessenta: 60, noventa: 90, cento: 100,
}
const PROIBIDOS: [string, RegExp][] = [
  ['recusa', /\bn[ãa]o (?:é|será|foi) poss[íi]vel|\bn[ãa]o (?:podemos|poderemos|aceitamos|cobrimos|conseguimos)|\binfelizmente\b[^.]{0,60}\bn[ãa]o\b|\bn[ãa]o (?:tem|há) direito/i],
  ['promessa fora da política', /\b(?:garantimos|prometemos|indeniza\w*|brinde|b[ôo]nus|cupom|vale-compra|cr[ée]dito na loja|gratuitamente em dobro)\b/i],
  ['diz que algo já foi feito', /\bj[áa] (?:estornamos|devolvemos|enviamos|abrimos|solicitamos|iniciamos|registramos|providenciamos|acionamos)|\b(?:foi|está) (?:aprovad|estornad|reembolsad)[oa]/i],
  ['link ou contato', /https?:|www\.|@\w|\.com\b/i],
  ['pede dado pessoal', /\b(?:informe|envie|mande|confirme|passe)\b[^.]{0,40}\b(?:CPF|endere[çc]o|cart[ãa]o|senha)\b/i],
  ['código ou marcação', /[<>`]/],
]

export type Conferencia = { aprovado: true; texto: string } | { aprovado: false; problemas: string[] }

export function conferir(texto: string, citadas: string[], decisoes: Cabe[], entregues: Regra[]): Conferencia {
  const problemas: string[] = []
  const marcadores = numerar(decisoes)
  const usados = [...texto.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]!)

  for (const m of marcadores) if (!usados.includes(m.nome)) problemas.push(`faltou o marcador ${m.nome}`)
  for (const u of usados) if (!marcadores.some((m) => m.nome === u)) problemas.push(`marcador desconhecido: ${u}`)

  const semMarcador = texto.replace(/\{\{\s*\w+\s*\}\}/g, ' ')
  if (/[{}]/.test(semMarcador)) problemas.push('marcador malformado')

  // Só passam números que já estão nas regras do assunto ou no número do pedido.
  const tipos = new Set(decisoes.map((d) => d.tipo))
  const permitidos = new Set<number>()
  for (const r of entregues) if (tipos.has(r.tipo)) for (const c of Object.values(r.campos)) if (typeof c.valor === 'number') permitidos.add(c.valor)
  const semPedido = decisoes.reduce((t, d) => t.replaceAll(d.pedido.numero, ' '), semMarcador)
  for (const m of semPedido.matchAll(/\d+(?:[.,/]\d+)*/g)) if (!permitidos.has(Number(m[0]))) problemas.push(`número fora da política: ${m[0]}`)
  for (const m of semPedido.toLowerCase().matchAll(/(?<![\p{L}])([\p{L}]+)\s+(dias?|semanas?|m[êe]s|meses|horas?)(?![\p{L}])/gu)) {
    const n = POR_EXTENSO[m[1]!]
    if (n !== undefined && !(m[2]!.startsWith('dia') && permitidos.has(n))) problemas.push(`prazo fora da política: ${m[0]}`)
  }

  for (const [nome, padrao] of PROIBIDOS) if (padrao.test(semMarcador)) problemas.push(nome)
  for (const d of decisoes) for (const p of d.precisaPedir) if (!p.padrao.test(texto)) problemas.push(`não pediu ${p.nome}`)

  if (!citadas.length) problemas.push('não citou regra')
  for (const c of citadas) {
    const regra = entregues.find((r) => r.codigo === c)
    if (!regra) problemas.push(`citou ${c}, que não foi entregue`)
    else if (!tipos.has(regra.tipo)) problemas.push(`citou ${c}, que é de outro assunto`)
  }

  const pronto = texto.replace(/\{\{\s*(\w+)\s*\}\}/g, (t, n: string) => marcadores.find((m) => m.nome === n)?.valor ?? t)
  if (pronto.length < LIMITES.rascunho.minimo_caracteres) problemas.push('curto demais')
  if (pronto.length > LIMITES.rascunho.maximo_caracteres) problemas.push('longo demais')
  return problemas.length ? { aprovado: false, problemas: [...new Set(problemas)] } : { aprovado: true, texto: pronto }
}
