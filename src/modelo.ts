export type Mensagem = { role: 'system' | 'user' | 'assistant'; content: string }
export type Resposta = { conteudo: string; ms: number; tokensLidos: number; tokensEscritos: number; cortada: boolean }
export type Esquema = Record<string, unknown>

export interface Modelo {
  responder(mensagens: Mensagem[], esquema: Esquema, opcoes?: { prazoMs?: number }): Promise<Resposta>
  significados(textos: string[]): Promise<number[][]>
}

/** O servidor sumiu. Diferente de resposta ruim: vale parar e retomar depois. */
export class ServidorForaDoAr extends Error {}

export class Ollama implements Modelo {
  readonly base: string
  readonly nome: string
  readonly nomeSignificado: string
  readonly #pensar: false | undefined
  constructor(base: string, nome: string, nomeSignificado: string, podeDesligarPensamento: boolean) {
    this.base = base
    this.nome = nome
    this.nomeSignificado = nomeSignificado
    this.#pensar = podeDesligarPensamento ? false : undefined
  }

  async responder(mensagens: Mensagem[], esquema: Esquema, { prazoMs = 180_000 } = {}): Promise<Resposta> {
    const inicio = performance.now()
    const r = await chamar(this.base, '/api/chat', {
      model: this.nome, messages: mensagens, format: esquema, stream: false, keep_alive: '30m', think: this.#pensar,
      options: { temperature: 0, seed: 7, num_ctx: 8192, num_predict: 900 },
    }, prazoMs) as { message?: { content?: string }; done_reason?: string; prompt_eval_count?: number; eval_count?: number }
    return {
      conteudo: r.message?.content ?? '', ms: Math.round(performance.now() - inicio),
      tokensLidos: r.prompt_eval_count ?? 0, tokensEscritos: r.eval_count ?? 0, cortada: r.done_reason === 'length',
    }
  }

  async significados(textos: string[]): Promise<number[][]> {
    // num_gpu 0: esta conta é leve e não deve disputar a placa com o modelo que redige.
    const r = await chamar(this.base, '/api/embed', { model: this.nomeSignificado, input: textos, options: { num_gpu: 0 } }, 180_000) as { embeddings?: number[][] }
    if (r.embeddings?.length !== textos.length) throw new Error('O modelo de significado devolveu uma quantidade errada de resultados.')
    return r.embeddings
  }
}

export async function chamar(base: string, caminho: string, corpo?: unknown, prazoMs = 10_000): Promise<unknown> {
  let r: Response
  try {
    r = await fetch(base + caminho, {
      method: corpo ? 'POST' : 'GET', signal: AbortSignal.timeout(prazoMs),
      ...(corpo ? { body: JSON.stringify(corpo), headers: { 'content-type': 'application/json' } } : {}),
    })
  } catch (e) {
    if (e instanceof Error && e.name === 'TimeoutError') throw new Error(`Passou de ${Math.round(prazoMs / 1000)} segundos sem resposta.`)
    throw new ServidorForaDoAr(`O Ollama não respondeu em ${base}.`, { cause: e })
  }
  if (!r.ok) throw new Error(`O Ollama respondeu com erro ${r.status}: ${(await r.text()).slice(0, 300)}`)
  try {
    return await r.json()
  } catch (e) {
    throw new ServidorForaDoAr('A resposta do Ollama chegou incompleta.', { cause: e })
  }
}
