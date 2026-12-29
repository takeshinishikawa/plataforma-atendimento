// Um arquivo só para mandar. Cada parte entra nele assim que termina.
import { existsSync } from 'node:fs'
import { Parar } from './comparar.ts'
import { arquivo, gravar, lerJson } from './meus.ts'
import { ServidorForaDoAr } from '../src/modelo.ts'

export const SAIDA = 'ENVIAR-A-PROVA-3.json'
export type Pacote = { formato: 1; ensaio?: { forma: string | null; codigo: string } & Record<string, unknown>; prova?: { linhas: unknown[]; passou: boolean } & Record<string, unknown>; tela?: Record<string, unknown> }
export const lerPacote = (): Pacote => existsSync(arquivo(SAIDA)) ? lerJson<Pacote>(SAIDA) : { formato: 1 }
export const juntar = (parte: object): void => gravar(SAIDA, { ...lerPacote(), ...parte })

export async function protegido(acao: () => Promise<void>): Promise<void> {
  try { await acao() } catch (e) {
    if (e instanceof Parar) console.log(`\n${e.message}`)
    else if (e instanceof ServidorForaDoAr) console.log('\nO Ollama parou de responder. Nada do que já foi feito se perdeu.\nAbra o Ollama de novo e rode este arquivo outra vez: ele continua de onde parou.')
    else {
      console.log('\nDeu um erro que eu não esperava. Copie as linhas abaixo e mande na conversa:')
      console.error(e)
    }
    process.exitCode = 1
  }
}
protegido.parar = (m: string): never => { throw new Parar(m) }
