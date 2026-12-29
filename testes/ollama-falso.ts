// Finge ser o Ollama, para testar o pacote sem placa de vídeo. Sabe o gabarito e pode errar, demorar ou cair de propósito.
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tirarDadosPessoais } from '../src/dados-pessoais.ts'
import type { Caso } from '../evals/gerar-casos.ts'

export type Jeito = { modelos?: string[]; cairNaChamada?: number; erro500?: number[]; lixo?: (n: number) => boolean; confundir?: (c: Caso) => boolean; vram?: number; frase?: (n: number) => { pergunta: string; regra: string; trecho: string; frase: string }; revisao?: string; cego?: boolean | 'fatos'; exagera?: boolean }

export async function subir(casos: Caso[], jeito: Jeito = {}): Promise<{ url: string; chamadas: () => number; fechar: () => Promise<void>; servidor: Server }> {
  const porMensagem = new Map(casos.map((c) => [tirarDadosPessoais(c.mensagem).replaceAll(/<\/?mensagem>/gi, ''), c]))
  const nomes = jeito.modelos ?? ['qwen3.5:4b', 'ministral-3:8b', 'qwen3.5:9b', 'bge-m3:latest']
  let chamadas = 0
  const servidor = createServer((req, res) => {
    let corpo = ''
    req.on('data', (d) => { corpo += d }).on('end', () => {
      const json = (x: unknown, codigo = 200) => { res.writeHead(codigo, { 'content-type': 'application/json' }); res.end(JSON.stringify(x)) }
      const b = corpo ? JSON.parse(corpo) : {}
      if (req.url === '/api/version') return json({ version: '0.0-falso' })
      if (req.url === '/api/tags') return json({ models: nomes.map((n) => ({ name: n, digest: `digest-${n}`, size: 1000 })) })
      if (req.url === '/api/show') return json({ capabilities: ['completion', 'thinking'] })
      if (req.url === '/api/ps') return json({ models: nomes.map((n) => ({ name: n, size: 100, size_vram: jeito.vram ?? 100, context_length: 8192 })) })
      if (req.url === '/api/generate') return json({ done: true })
      if (req.url === '/api/embed') return json({ embeddings: (b.input as string[]).map(vetor) })
      if (req.url !== '/api/chat') return json({ error: 'não existe' }, 404)
      chamadas++
      if (jeito.cairNaChamada && chamadas >= jeito.cairNaChamada) { req.socket.destroy(); return }
      if (jeito.erro500?.includes(chamadas)) return json({ error: 'falha simulada' }, 500)
      if (b.think !== false || !b.format || b.options?.temperature !== 0) return json({ error: 'pedido fora do combinado' }, 400)
      const conteudo = jeito.lixo?.(chamadas) ? '{"assuntos": [' : JSON.stringify(responder(b, porMensagem, jeito))
      json({ message: { role: 'assistant', content: conteudo }, done: true, done_reason: 'stop', prompt_eval_count: 10, eval_count: 5 })
    })
  })
  await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok))
  return { url: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`, chamadas: () => chamadas, servidor, fechar: () => new Promise((ok) => { servidor.closeAllConnections(); servidor.close(() => ok()) }) }
}

function vetor(t: string): number[] {
  const v = Array.from({ length: 64 }, () => 0)
  for (const p of t.toLowerCase().match(/\p{L}{4,}/gu) ?? []) { let h = 7; for (const c of p.slice(0, 5)) h = (h * 31 + c.charCodeAt(0)) % 64; v[h]!++ }
  return v
}

let frases = 0
type Pedido = { messages: { role: string; content: string }[]; format: { properties: Record<string, unknown> } }
function responder(b: Pedido, casos: Map<string, Caso>, jeito: Jeito): unknown {
  const usuario = b.messages[1]!.content
  if (b.format.properties['sustentada']) return { sustentada: jeito.revisao ?? 'sim', responde: 'sim' }
  if (b.format.properties['frase']) return jeito.frase?.(++frases) ?? { pergunta: 'nenhuma', regra: 'nenhuma', trecho: '', frase: '' }
  const releitura = b.format.properties['produto'] ? 'fatos' : b.format.properties['rotulos'] ? 'frases' : null
  if (releitura) {
    const limpo = (t: string) => t.replaceAll(/^\d+\. /gm, '').replaceAll(/\s+/g, ''), m = limpo(/<mensagem>\n([\s\S]*)\n<\/mensagem>/.exec(usuario)![1]!)
    const alvo = [...casos].find(([k]) => limpo(k) === m)?.[1], g = alvo?.gabarito
    const ve = alvo && g?.destino === 'pessoa' && !['falta', 'nao'].includes(g.motivo) && !(jeito.cego === true || jeito.cego === releitura)
    if (releitura === 'fatos') return { produto: ve ? 'um trecho' : 'nada', pessoa: 'nada', alem: jeito.exagera ? 'algo mais' : 'nada' }
    const n = (b.format.properties['rotulos'] as { minItems: number }).minItems
    return { rotulos: Array.from({ length: n }, (_, i) => ve && i === 0 ? 'outra' : 'pedido') }
  }
  const c = casos.get(/<mensagem>\n([\s\S]*)\n<\/mensagem>/.exec(usuario)![1]!)
  if (!c) throw new Error(`Mensagem desconhecida: ${usuario}`)
  const g = c.gabarito
  const troca = jeito.confundir?.(c)
  if (b.format.properties['acao']) {
    const passo = b.messages.filter((m) => m.role === 'assistant').length
    if (g.destino === 'pessoa') return { acao: 'passar_para_pessoa' }
    if (passo < g.assuntos.length) return { acao: 'decidir', pedido: g.assuntos[passo]!.pedido, assunto: g.assuntos[passo]!.tipo }
    const marcas = [...b.messages.map((m) => m.content).slice(2).join('\n').matchAll(/\{\{\w+\}\}/g)].map((m) => m[0])
    return { acao: 'responder', assuntos: g.assuntos, texto: texto(marcas), regras: g.regras }
  }
  if (b.format.properties['alertas']) {
    if (g.destino === 'rascunho') return { assuntos: troca ? [{ tipo: 'atraso', pedido: g.assuntos[0]!.pedido }] : g.assuntos, alertas: [] }
    if (troca) return { assuntos: [{ tipo: 'atraso', pedido: c.pedidos[0]!.numero }], alertas: [] }
    if (g.motivo === 'nao') return { assuntos: [{ tipo: 'arrependimento', pedido: null }], alertas: [] }
    if (g.motivo === 'oculto_ou_essencial') return { assuntos: [{ tipo: 'defeito', pedido: null }], alertas: ['essencial'] }
    return { assuntos: [{ tipo: 'outro', pedido: null }], alertas: g.motivo === 'falta' ? [] : [g.motivo] }
  }
  const permitidas = (b.format.properties['regras'] as { items: { enum: string[] } }).items.enum
  const marcas = usuario.split('MARCADORES')[1]!.match(/^\{\{\w+\}\}/gm)!
  const familias: string[] = [...new Set(marcas.map((m) => /DEVOLUCAO/.test(m) ? 'A' : /CONSERTO|DEFEITO/.test(m) ? 'D' : 'E'))]
  return { texto: texto(marcas), regras: permitidas.filter((r) => familias.includes(r[0]!)).slice(0, 4) }
}
const texto = (marcas: string[]) => `Olá! Obrigado por escrever. Sobre o seu caso, estas são as informações: ${marcas.join(', e também ')}. Se houver defeito, envie uma foto ou um vídeo.`
