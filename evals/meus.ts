import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { montar, type Caso } from './gerar-casos.ts'

export const PASTA_MEUS = process.env['MEUS'] ?? new URL('meus/', import.meta.url)
export const RESULTADOS = process.env['RESULTADOS'] ?? new URL('resultados/', import.meta.url)
const juntar = (pasta: string | URL, nome: string) => typeof pasta === 'string' ? `${pasta}/${nome}` : new URL(nome, pasta)
export const arquivoMeus = () => juntar(PASTA_MEUS, 'mensagens.json')
export const arquivo = (nome: string) => juntar(RESULTADOS, nome)

export const caminho = (nome: string): string => { const a = arquivo(nome); return typeof a === 'string' ? a : fileURLToPath(a) }

export type Situacao = { titulo: string; contexto: string; jeito: string; linha: string }
export const SITUACOES = JSON.parse(readFileSync(new URL('situacoes.json', import.meta.url), 'utf8')) as Situacao[]

export function lerMeus(): string[] {
  const f = arquivoMeus()
  if (!existsSync(f)) return SITUACOES.map(() => '')
  const lidas = JSON.parse(readFileSync(f, 'utf8')) as unknown[]
  return SITUACOES.map((_, i) => String(lidas[i] ?? '').trim())
}

export function meusCasos(): Caso[] {
  return lerMeus().flatMap((texto, i) => texto ? [montar(`${SITUACOES[i]!.linha} | ${texto.replaceAll(/\s+/g, ' ')}`, 'meus', i + 1)] : [])
}

export function gravar(nome: string, dados: unknown): void { gravarEm(arquivo(nome), JSON.stringify(dados)) }
export function gravarEm(f: string | URL, texto: string): void {
  mkdirSync(dirname(typeof f === 'string' ? f : fileURLToPath(f)), { recursive: true })
  writeFileSync(f, texto)
}
export const lerJson = <T>(nome: string): T => JSON.parse(readFileSync(arquivo(nome), 'utf8')) as T

export type Item = { id: string; caso: string; origem: string; modelo: string; mensagem: string; texto: string; deveria: { assuntos: string[]; fatos: string[] } | null }
export type Voto = { certo: 'sim' | 'nao' | null; responde: 'sim' | 'nao' | null; porque: string }

/** Um voto só vale para o texto que foi lido. Se a medição mudou o texto, o voto antigo cai. */
export function votosDe(itens: Item[]): (Voto | null)[] {
  const v = existsSync(arquivo('votos.json')) ? lerJson<Record<string, Voto & { texto: string }>>('votos.json') : {}
  return itens.map((i) => {
    const x = v[i.id]
    return x?.texto === i.texto ? { certo: x.certo, responde: x.responde, porque: x.porque } : null
  })
}

/** Põe a conferência feita pela pessoa dentro do arquivo a enviar. */
export function juntarVotos(): void {
  const itens = lerJson<Item[]>('conferir.json'), votos = votosDe(itens)
  if (!votos.some(Boolean)) return
  gravar('ENVIAR-ESTE-ARQUIVO.json', { ...lerJson<object>('ENVIAR-ESTE-ARQUIVO.json'), conferencia: itens.map((i, n) => ({ ...i, voto: votos[n] })) })
}
