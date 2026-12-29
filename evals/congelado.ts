// O que a prova mede, congelado. Se uma letra destes arquivos mudar, o ensaio e a prova se recusam a rodar.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { Parar } from './comparar.ts'

export const LACRE = '0fe32cbaac27ce389c8f3579fac158292ce3c409cc4dc9646368e61544558063'
export const CODIGO = '26dca9bc7ee14b1f'
/** O modelo exato que foi medido desde a comparação. Outro com o mesmo nome não vale. */
export const DIGEST = process.env['DIGEST'] ?? '56671c2ab9385f9cfcb404638e32cd62d88e3501d44822208363c010179a3c90'

const MEDIDOS = ['alertas', 'buscar', 'conferir', 'dados-pessoais', 'datas', 'decidir', 'fluxo', 'identificar', 'modelo', 'politica', 'pronto', 'redigir', 'releitura', 'tipos'].map((f) => `../src/${f}.ts`)
  .concat(['../politica/politica.json', '../config/limites.json', '../testes/respostas-gravadas.json'], ['comparar', 'corrigir', 'criterios', 'diario', 'ensaio', 'gerar-casos', 'meus', 'pacote', 'prova'].map((f) => `${f}.ts`))
const sha = (t: string) => createHash('sha256').update(t).digest('hex')
const ler = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
export const codigoMedido = (): string => sha(MEDIDOS.map((f) => f + ler(f)).join('')).slice(0, 16)
export function conferirCodigo(): void { if (codigoMedido() !== CODIGO) throw new Parar('O código que a prova mede mudou desde que foi congelado. Não rodei. Conte isso na conversa.') }
export function casosLacrados<T>(): T {
  const texto = ler('casos-prova-3.json')
  if (sha(texto) !== LACRE) throw new Parar('O arquivo da prova mudou desde que foi lacrado. Não rodei. Conte isso na conversa.')
  return JSON.parse(texto) as T
}
