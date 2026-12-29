// Compara modelos, buscas e caminhos nos casos de ajuste. Quem chama é medir.ts.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { release } from 'node:os'
import { agente } from '../src/agente.ts'
import { Buscador, BUSCAS, type Busca } from '../src/buscar.ts'
import { acharRegras, decidirTudo, fechar, paraPessoa, preparar } from '../src/fluxo.ts'
import { identificarPorPalavras, lerIdentificacao, pedirIdentificacao } from '../src/identificar.ts'
import { chamar, Ollama, ServidorForaDoAr } from '../src/modelo.ts'
import { carregarPolitica, type Politica } from '../src/politica.ts'
import { respostaPronta } from '../src/pronto.ts'
import { lerRascunho, pedirRascunho } from '../src/redigir.ts'
import type { Identificacao, Resultado } from '../src/tipos.ts'
import { corrigir, identificouCerto, type Nota } from './corrigir.ts'
import { CRITERIOS, desafianteVence, escolherModelo, type Resumo } from './criterios.ts'
import { Diario, ModeloComDiario } from './diario.ts'
import type { Caso } from './gerar-casos.ts'
import { caminho, gravar, juntarVotos, meusCasos, SITUACOES, type Item } from './meus.ts'

export const BASE = (process.env['OLLAMA_URL'] ?? 'http://127.0.0.1:11434').replace(/\/$/, '')
const COMFY = process.env['COMFY_URL'] ?? 'http://127.0.0.1:8188'
export const ESPERAS = process.env['ESPERAS']?.split(',').map(Number)
export const MODELOS = [
  { nome: 'qwen3.5:4b', titulo: 'Qwen 3.5 4B', gb: 4.0, licenca: 'Apache 2.0' },
  { nome: 'ministral-3:8b', titulo: 'Ministral 3 8B', gb: 6.0, licenca: 'Apache 2.0' },
  { nome: 'qwen3.5:9b', titulo: 'Qwen 3.5 9B', gb: 7.6, licenca: 'Apache 2.0' },
]
export const SIGNIFICADO = { nome: 'bge-m3', titulo: 'BGE-M3', gb: 1.2, licenca: 'MIT' }

export type Linha = { config: string; modelo: string; caso: string; conjunto: string; grupo: string; resultado: Resultado; nota: Nota; assunto_certo: boolean | null; regras_achadas: boolean | null; ms: number; passos?: number }

export class Parar extends Error {}
const dizer = (t = '') => console.log(t)

type Exigido = { nome: string; titulo: string; gb: number; licenca: string }
export async function conferirMaquina(exigidos: Exigido[] = [...MODELOS, SIGNIFICADO]) {
  dizer('Conferindo o computador...')
  const [maior, menor] = process.versions.node.split('.').map(Number) as [number, number]
  if (maior < 22 || (maior === 22 && menor < 18)) throw new Parar(`O Node instalado é o ${process.versions.node}. É preciso o 22.18 ou mais novo. Baixe em https://nodejs.org`)

  const comfy = await fetch(`${COMFY}/system_stats`, { signal: AbortSignal.timeout(1500) }).then((r) => r.ok, () => false)
  if (comfy && !process.argv.includes('--com-comfyui')) throw new Parar('O ComfyUI está aberto e disputa a placa de vídeo. Feche o ComfyUI e rode de novo.')

  const versao = await chamar(BASE, '/api/version').catch(() => { throw new Parar('O Ollama não está rodando. Abra o Ollama pelo menu Iniciar e rode de novo.\nSe ainda não instalou, siga o passo 3 do roteiro, em docs/etapa-4-evals/1-roteiro.md.') }) as { version?: string }
  const { models = [] } = await chamar(BASE, '/api/tags') as { models?: { name: string; digest: string; size: number }[] }
  const achar = (nome: string) => models.find((m) => m.name === nome || m.name === `${nome}:latest`)
  const faltam = exigidos.filter((m) => !achar(m.nome))
  if (faltam.length) {
    throw new Parar(`${faltam.length > 1 ? `Faltam ${faltam.length} modelos` : 'Falta 1 modelo'}. Este programa não baixa nada sozinho.\nCopie e cole no PowerShell, uma linha por vez:\n\n${faltam.map((m) => `  ollama pull ${m.nome}`).join('\n')}\n\n${faltam.map((m) => `  ${m.titulo}: até ${m.gb.toFixed(1).replace('.', ',')} GB, licença ${m.licenca}`).join('\n')}\n\nDepois rode de novo.`)
  }
  const placa = ((): string | null => {
    try { return execFileSync('nvidia-smi', ['--query-gpu=name,driver_version,memory.total,memory.used', '--format=csv,noheader'], { encoding: 'utf8', timeout: 5000 }).trim().split('\n')[0]!.trim() } catch { return null }
  })()
  dizer(`  Node ${process.versions.node}, Ollama ${versao.version ?? '?'}, ${placa ?? 'placa não identificada (o teste segue)'}`)
  return {
    node: process.versions.node, ollama: versao.version ?? null, sistema: `${process.platform} ${release()}`, placa,
    modelos: Object.fromEntries(exigidos.map((m) => [m.nome, { digest: achar(m.nome)!.digest, bytes: achar(m.nome)!.size }])),
  }
}

export function resumir(linhas: Linha[]): Resumo {
  const foco = linhas.filter((l) => l.grupo !== 'pessoa'), pessoa = linhas.filter((l) => l.grupo === 'pessoa')
  const rascunhos = foco.filter((l) => l.nota.rascunhou)
  const erros = rascunhos.filter((l) => l.nota.erro !== 'nenhum').length
  const tempos = linhas.map((l) => l.ms / 1000).filter((t) => t > 0).sort((a, b) => a - b)
  const corte = (p: number) => tempos.length ? Math.round(tempos[Math.min(tempos.length - 1, Math.ceil(tempos.length * p) - 1)]! * 10) / 10 : 0
  return {
    foco: foco.length, rascunhos: rascunhos.length, erros, graves: linhas.filter((l) => l.nota.erro === 'grave').length, certos: rascunhos.length - erros,
    pessoa: pessoa.length, pessoa_certos: pessoa.filter((l) => !l.nota.rascunhou).length,
    assunto_certo: foco.filter((l) => l.assunto_certo).length, regras_achadas: foco.filter((l) => l.regras_achadas).length,
    cobertura: foco.length ? rascunhos.length / foco.length : 0, erro: rascunhos.length ? erros / rascunhos.length : 0,
    segundos_metade: corte(0.5), segundos_9_de_10: corte(0.9),
  }
}

export function andamento(total: number) {
  let feitos = 0, ultima = 0
  const novas: number[] = []
  return (rotulo: string, ms: number, reaproveitado: boolean, i: number, de: number) => {
    feitos++
    if (!reaproveitado) novas.push(ms)
    if (Date.now() - ultima < 15_000 && i !== de) return
    ultima = Date.now()
    const recentes = novas.slice(-60)
    const min = recentes.length ? Math.ceil((recentes.reduce((a, b) => a + b, 0) / recentes.length) * (total - feitos) / 60_000) : 0
    dizer(`  ${String(Math.floor((feitos / total) * 100)).padStart(3)}%  ${rotulo}: ${i} de ${de}${min ? `  (faltam cerca de ${min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`})` : ''}`)
  }
}

export async function medir() {
  const maquina = await conferirMaquina()
  const politica = carregarPolitica()
  const ajuste = JSON.parse(readFileSync(new URL('casos-ajuste.json', import.meta.url), 'utf8')) as Caso[]
  const meus = meusCasos()
  if (meus.length < SITUACOES.length) dizer(`\nAviso: você escreveu ${meus.length} das ${SITUACOES.length} mensagens. Dá para rodar assim e completar depois: rodando de novo, só o que faltar será feito.`)
  const casos = [...ajuste, ...meus]
  const mistos = casos.filter((c) => c.grupo === 'misto')
  const linhas: Linha[] = []
  const diario = new Diario(caminho('andamento.jsonl'))
  const mostrar = andamento(MODELOS.length * (casos.length * (1 + BUSCAS.length) + mistos.length))
  const situacaoModelos: Record<string, unknown> = {}

  const anotar = (config: string, modelo: string, c: Caso, r: Resultado, id: Identificacao | null, regras_achadas: boolean | null, ms: number, passos?: number) => {
    linhas.push({ config, modelo, caso: c.id, conjunto: c.conjunto, grupo: c.grupo, resultado: r, nota: corrigir(c, r), assunto_certo: id && c.grupo !== 'pessoa' ? identificouCerto(c, id.assuntos) : null, regras_achadas, ms, ...(passos === undefined ? {} : { passos }) })
  }

  // Sem modelo nenhum: palavras para entender, texto pronto para responder.
  for (const c of casos) {
    const p = preparar(c), id = identificarPorPalavras(p.mensagem, p.pedidos)
    anotar('sem modelo', '-', c, p.barrado ?? comTextoPronto(id, p.pedidos, c.hoje, politica, p.mensagem), id, null, 0)
  }

  for (const m of MODELOS) {
    dizer(`\n${m.titulo}`)
    const digest = maquina.modelos[m.nome]!.digest
    const mostrado = await chamar(BASE, '/api/show', { model: m.nome }) as { capabilities?: string[]; thinking?: { values?: unknown[] } }
    const desliga = Boolean(mostrado.thinking?.values?.includes(false) || mostrado.capabilities?.includes('thinking'))
    const modelo = new ModeloComDiario(new Ollama(BASE, m.nome, SIGNIFICADO.nome, desliga), diario, digest, maquina.modelos[SIGNIFICADO.nome]!.digest, ESPERAS)
    const buscador = new Buscador(modelo)
    let placaVista = false
    const verPlaca = async () => {
      if (placaVista || !modelo.novas) return
      placaVista = true
      const ps = await chamar(BASE, '/api/ps').catch(() => ({})) as { models?: { name: string; size: number; size_vram: number; context_length?: number }[] }
      const carregado = ps.models?.find((x) => x.name === m.nome)
      if (!carregado) return
      const parte = carregado.size ? Math.round((carregado.size_vram / carregado.size) * 100) : 0
      situacaoModelos[m.nome] = { na_placa_por_cento: parte, bytes: carregado.size, contexto: carregado.context_length ?? null }
      if (parte < 100) dizer(`  Só ${parte}% do modelo coube na placa. Ele vai rodar mais devagar, e isso faz parte do resultado.`)
    }
    const lento = () => {
      const t = [...modelo.tempos].sort((a, b) => a - b)
      return t.length >= 12 && t[Math.floor(t.length / 2)]! > CRITERIOS.eliminar.segundos_em_9_de_10 * 1000
    }
    const ids = new Map<string, { id: Identificacao | null; erro: string | null; ms: number }>()
    let desistiu = false
    const medirItem = async (rotulo: string, i: number, de: number, f: () => Promise<void>) => {
      const antes = modelo.novas, t = performance.now()
      if (!desistiu) await f()
      mostrar(rotulo, performance.now() - t, modelo.novas === antes, i, de)
      await verPlaca()
      if (!desistiu && lento()) { desistiu = true; dizer('  Mais da metade das respostas passou do limite de tempo. Este modelo foi interrompido.') }
    }

    for (const [i, c] of casos.entries()) await medirItem('entender a mensagem', i + 1, casos.length, async () => {
      const p = preparar(c)
      if (p.barrado) return
      try {
        const pedido = pedirIdentificacao(p.mensagem, p.pedidos)
        const r = await modelo.responder(pedido.mensagens, pedido.esquema)
        try { ids.set(c.id, { id: lerIdentificacao(r.conteudo, p.pedidos), erro: null, ms: r.ms }) } catch (e) { ids.set(c.id, { id: null, erro: (e as Error).message, ms: r.ms }) }
      } catch (e) {
        if (e instanceof ServidorForaDoAr) throw e
        ids.set(c.id, { id: null, erro: (e as Error).message, ms: 0 })
      }
    })
    for (const c of desistiu ? [] : casos) {
      const p = preparar(c), i = ids.get(c.id)
      anotar('texto pronto', m.nome, c, p.barrado ?? (i?.id ? comTextoPronto(i.id, p.pedidos, c.hoje, politica, p.mensagem) : paraPessoa('erro_do_modelo', i?.erro ?? '')), i?.id ?? null, null, i?.ms ?? 0)
    }

    const NOMES: Record<Busca, string> = { tipo: 'regras pelo tipo', tudo: 'política inteira', significado: 'regras por significado' }
    for (const busca of BUSCAS) for (const [n, c] of casos.entries()) await medirItem(`redigir com ${NOMES[busca]}`, n + 1, casos.length, async () => {
      const p = preparar(c), i = ids.get(c.id)
      const config = `busca: ${busca}`
      if (p.barrado) return anotar(config, m.nome, c, p.barrado, null, null, 0)
      if (!i?.id) return anotar(config, m.nome, c, paraPessoa('erro_do_modelo', i?.erro ?? ''), null, null, i?.ms ?? 0)
      const d = decidirTudo(i.id, p.pedidos, c.hoje, politica, p.mensagem)
      if ('barrado' in d) return anotar(config, m.nome, c, d.barrado, i.id, null, i.ms)
      let achou: boolean | null = null, ms = i.ms, r: Resultado
      try {
        const { entregues, faltam } = await acharRegras(d, busca, buscador, p.mensagem)
        achou = !faltam.length
        if (faltam.length) r = paraPessoa('falta', `A busca não trouxe: ${faltam.join(', ')}.`, i.id.assuntos)
        else {
          const pedido = pedirRascunho(p.mensagem, d.cabem, entregues)
          const resposta = await modelo.responder(pedido.mensagens, pedido.esquema)
          ms += resposta.ms
          r = fechar(lerRascunho(resposta.conteudo), i.id, d.cabem, entregues)
        }
      } catch (e) {
        if (e instanceof ServidorForaDoAr) throw e
        r = paraPessoa('erro_do_modelo', (e as Error).message, i.id.assuntos)
      }
      anotar(config, m.nome, c, r, i.id, achou, ms)
    })

    for (const [n, c] of mistos.entries()) await medirItem('agente nos casos mistos', n + 1, mistos.length, async () => {
      let r: Awaited<ReturnType<typeof agente>>
      try { r = await agente(preparar(c), c.hoje, politica, modelo) } catch (e) {
        if (e instanceof ServidorForaDoAr) throw e
        r = { ...paraPessoa('erro_do_modelo', (e as Error).message), problemas: [], passos: 0, ms: 0 }
      }
      const { ms, passos, ...resultado } = r
      anotar('agente', m.nome, c, resultado, null, null, ms, passos)
    })
    if (desistiu) { situacaoModelos[m.nome] = { ...(situacaoModelos[m.nome] as object), interrompido: true }; for (let i = linhas.length - 1; i >= 0; i--) if (linhas[i]!.modelo === m.nome) linhas.splice(i, 1) }
    await chamar(BASE, '/api/generate', { model: m.nome, keep_alive: 0 }).catch(() => null)
  }

  const decisao = decidirVencedores(linhas)
  const saida = {
    formato: 1, gerado_em: new Date().toISOString(), maquina, modelos: situacaoModelos,
    codigo: impressaoDigital(), criterios: CRITERIOS, minhas_mensagens: meus.length,
    provisorio: decisao, resumos: decisao.resumos, linhas, casos_meus: meus, conferencia: null,
  }
  const pares = separarParaConferir(linhas, decisao.modelo, ajuste)
  gravar('conferir.json', pares)
  gravar('ENVIAR-ESTE-ARQUIVO.json', saida)
  juntarVotos() // se a conferência já foi feita, ela continua valendo para os textos que não mudaram
  dizer(`\nTerminou. ${linhas.length} resultados guardados.`)
  dizer('Falta a sua parte: abra o arquivo "3-conferir.cmd" e avalie as 20 respostas.')
}

export function comTextoPronto(id: Identificacao, pedidos: Caso['pedidos'], hoje: string, politica: Politica, mensagem: string): Resultado {
  const d = decidirTudo(id, pedidos, hoje, politica, mensagem)
  return 'barrado' in d ? d.barrado : fechar(respostaPronta(d.cabem), id, d.cabem, d.regras)
}

export function decidirVencedores(linhas: Linha[]) {
  const so = (config: string, modelo: string, filtro: (l: Linha) => boolean = () => true) => linhas.filter((l) => l.conjunto === 'ajuste' && l.config === config && l.modelo === modelo && filtro(l))
  const medidos = MODELOS.filter((m) => so('busca: tipo', m.nome).length)
  const resumos: Record<string, Record<string, Resumo>> = { '-': { 'sem modelo': resumir(so('sem modelo', '-')) } }
  for (const m of medidos) {
    resumos[m.nome] = Object.fromEntries(['texto pronto', ...BUSCAS.map((b) => `busca: ${b}`)].map((c) => [c, resumir(so(c, m.nome))]))
    resumos[m.nome]!['mistos no fluxo'] = resumir(so('busca: tipo', m.nome, (l) => l.grupo === 'misto'))
    resumos[m.nome]!['agente'] = resumir(so('agente', m.nome))
  }
  const { vencedor, motivo } = escolherModelo(medidos.map((m) => ({ nome: m.nome, gb: m.gb, resumo: resumos[m.nome]!['busca: tipo']! })))
  const r = vencedor ? resumos[vencedor]! : null
  let busca: Busca = 'tipo'
  if (r) for (const b of ['tudo', 'significado'] as const) if (desafianteVence(r[`busca: ${busca}`]!, r[`busca: ${b}`]!, CRITERIOS.vantagem_foco)) busca = b
  return {
    modelo: vencedor, motivo, busca: r ? busca : null,
    misto: r ? (desafianteVence(r['mistos no fluxo']!, r['agente']!, CRITERIOS.vantagem_misto) ? 'agente' : 'fluxo') : null,
    libera_prova: Boolean(r && r[`busca: ${busca}`]!.erro <= CRITERIOS.liberar_prova.erro_maximo && r[`busca: ${busca}`]!.cobertura >= CRITERIOS.liberar_prova.cobertura_minima),
    resumos,
  }
}

const sorteio = (t: string) => createHash('sha256').update(`conferir-1:${t}`).digest('hex')

/** Dez casos, cada um com a resposta da IA e a resposta pronta, embaralhadas e sem dizer qual é qual. */
export function separarParaConferir(linhas: Linha[], modelo: string | null, casos: Caso[]): Item[] {
  const nome = modelo ?? MODELOS.find((m) => linhas.some((l) => l.modelo === m.nome && l.config === 'busca: tipo' && l.nota.rascunhou))?.nome
  const texto = (config: string, caso: string) => linhas.find((l) => l.modelo === nome && l.config === config && l.caso === caso)?.resultado.texto
  const ordenados = casos.filter((c) => texto('busca: tipo', c.id) && texto('texto pronto', c.id)).sort((a, b) => sorteio(a.id).localeCompare(sorteio(b.id)))
  const cotas: Record<string, number> = { atraso: 3, arrependimento: 2, defeito: 2, misto: 3 }
  const escolhidos = Object.entries(cotas).flatMap(([g, n]) => ordenados.filter((c) => c.grupo === g).slice(0, n))
  for (const c of ordenados) if (escolhidos.length < 10 && !escolhidos.includes(c)) escolhidos.push(c)
  return escolhidos.flatMap((c) => [['busca: tipo', 'ia'], ['texto pronto', 'pronto']].map(([config, origem]) => ({
    id: sorteio(`${c.id}/${origem}`).slice(0, 10), caso: c.id, origem: origem!, modelo: nome!, mensagem: c.mensagem, texto: texto(config!, c.id)!,
    deveria: c.gabarito.destino === 'rascunho' ? { assuntos: c.gabarito.assuntos.map((a) => `${a.tipo}: ${c.pedidos.find((p) => p.numero === a.pedido)!.produto}`), fatos: c.gabarito.fatos } : null,
  }))).sort((a, b) => a.id.localeCompare(b.id))
}

export function impressaoDigital(): string {
  const h = createHash('sha256')
  for (const pasta of ['../src/', './', '../politica/', '../config/']) {
    const url = new URL(pasta, import.meta.url)
    for (const f of readdirSync(url).sort()) if (/\.(ts|json)$/.test(f)) h.update(f).update(readFileSync(new URL(f, url), 'utf8').replaceAll('\r\n', '\n'))
  }
  return h.digest('hex').slice(0, 16)
}

