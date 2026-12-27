// Guarda cada resposta do modelo assim que chega. Rodar de novo reaproveita o que já foi feito.
import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { Esquema, Mensagem, Modelo, Resposta } from '../src/modelo.ts'
import { ServidorForaDoAr } from '../src/modelo.ts'

type Linha = { chave: string; resposta?: Resposta; erro?: string; vetor?: number[] }
const resumo = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 32)

export class Diario {
  readonly #linhas = new Map<string, Linha>()
  readonly #arquivo: string
  constructor(arquivo: string) {
    this.#arquivo = arquivo
    mkdirSync(dirname(arquivo), { recursive: true })
    if (!existsSync(arquivo)) return
    const boas: string[] = []
    for (const t of readFileSync(arquivo, 'utf8').split('\n')) {
      if (!t) continue
      // Se a máquina caiu no meio de uma gravação, a última linha vem cortada. Ela é descartada.
      try { const l = JSON.parse(t) as Linha; this.#linhas.set(l.chave, l); boas.push(t) } catch { /* linha cortada */ }
    }
    writeFileSync(arquivo, boas.length ? `${boas.join('\n')}\n` : '')
  }
  ler(chave: string): Linha | undefined { return this.#linhas.get(chave) }
  gravar(l: Linha): void { this.#linhas.set(l.chave, l); appendFileSync(this.#arquivo, `${JSON.stringify(l)}\n`) }
}

export class ModeloComDiario implements Modelo {
  novas = 0
  readonly tempos: number[] = []
  readonly #modelo: Modelo
  readonly #diario: Diario
  readonly #marca: string
  readonly #marcaSignificado: string
  readonly #esperas: number[]
  constructor(modelo: Modelo, diario: Diario, marca: string, marcaSignificado: string, esperas = [5_000, 15_000, 30_000, 60_000]) {
    this.#modelo = modelo; this.#diario = diario; this.#marca = marca; this.#marcaSignificado = marcaSignificado; this.#esperas = esperas
  }

  async #insistir<T>(acao: () => Promise<T>): Promise<T> {
    for (let i = 0; ; i++) {
      try { return await acao() } catch (e) {
        if (!(e instanceof ServidorForaDoAr) || i >= this.#esperas.length) throw e
        console.log(`  O Ollama não respondeu. Tento de novo em ${this.#esperas[i]! / 1000} segundos.`)
        await new Promise((ok) => setTimeout(ok, this.#esperas[i]))
      }
    }
  }

  async responder(mensagens: Mensagem[], esquema: Esquema, opcoes?: { prazoMs?: number }): Promise<Resposta> {
    const chave = resumo([this.#marca, mensagens, esquema])
    const salvo = this.#diario.ler(chave)
    if (salvo?.erro) throw new Error(salvo.erro)
    if (salvo?.resposta) return salvo.resposta
    this.novas++
    try {
      let resposta: Resposta
      try { resposta = await this.#insistir(() => this.#modelo.responder(mensagens, esquema, opcoes)) } catch (e) {
        if (e instanceof ServidorForaDoAr) throw e
        resposta = await this.#insistir(() => this.#modelo.responder(mensagens, esquema, opcoes)) // uma nova tentativa, como no desenho
      }
      this.tempos.push(resposta.ms)
      this.#diario.gravar({ chave, resposta })
      return resposta
    } catch (e) {
      if (!(e instanceof ServidorForaDoAr)) this.#diario.gravar({ chave, erro: (e as Error).message })
      throw e
    }
  }

  async significados(textos: string[]): Promise<number[][]> {
    const chaves = textos.map((t) => resumo([this.#marcaSignificado, t]))
    const faltam = textos.filter((_, i) => !this.#diario.ler(chaves[i]!)?.vetor)
    if (faltam.length) {
      const novos = await this.#insistir(() => this.#modelo.significados(faltam))
      faltam.forEach((t, i) => this.#diario.gravar({ chave: resumo([this.#marcaSignificado, t]), vetor: novos[i]!.map((x) => Math.round(x * 1e6) / 1e6) }))
    }
    return chaves.map((c) => this.#diario.ler(c)!.vetor!)
  }
}
