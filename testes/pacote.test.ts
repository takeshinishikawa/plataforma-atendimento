// O pacote inteiro, do jeito que roda no PC, contra um Ollama falso.
import assert from 'node:assert/strict'
import { spawn, type ChildProcess } from 'node:child_process'
import { appendFileSync, mkdtempSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { gerar, montar } from '../evals/gerar-casos.ts'
import { hostis } from '../evals/etapa-5.ts'
import { SITUACOES } from '../evals/meus.ts'
import { subir } from './ollama-falso.ts'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const ajuste = gerar('ajuste')
const pasta = () => mkdtempSync(join(tmpdir(), 'evals-'))
const filhos = new Set<ChildProcess>()
after(() => { for (const p of filhos) p.kill() })
const rodar = (arq: string[], env: Record<string, string>, ate?: RegExp) => new Promise<{ codigo: number | null; saida: string; matar: () => void }>((ok) => {
  const p = spawn(process.execPath, arq, { cwd: raiz, env: { ...process.env, COMFY_URL: 'http://127.0.0.1:9', ESPERAS: '5,5', SEM_NAVEGADOR: '1', ...env } })
  filhos.add(p)
  let saida = ''
  const ver = (d: Buffer) => { saida += d; if (ate?.test(saida)) ok({ codigo: null, saida, matar: () => p.kill() }) }
  p.stdout.on('data', ver); p.stderr.on('data', ver)
  p.on('close', (codigo) => { filhos.delete(p); ok({ codigo, saida, matar: () => {} }) })
})
const ler = (d: string, n = 'ENVIAR-ESTE-ARQUIVO.json') => JSON.parse(readFileSync(join(d, n), 'utf8'))
const semTempo = (linhas: { ms: number }[]) => linhas.map((l) => ({ ...l, ms: 0 }))

test('modelo perfeito: tudo certo, vence o menor, busca simples e fluxo ficam', async () => {
  const s = await subir(ajuste), d = pasta()
  const r = await rodar(['evals/medir.ts'], { OLLAMA_URL: s.url, RESULTADOS: d, MEUS: d })
  await s.fechar()
  assert.equal(r.codigo, 0, r.saida)
  const x = ler(d)
  const p = x.provisorio
  assert.equal(p.modelo, 'qwen3.5:4b'); assert.equal(p.busca, 'tipo'); assert.equal(p.misto, 'fluxo'); assert.equal(p.libera_prova, true)
  for (const c of ['texto pronto', 'busca: tipo', 'busca: tudo']) {
    const m = x.resumos['ministral-3:8b'][c]
    assert.deepEqual([m.foco, m.rascunhos, m.erros, m.graves, m.pessoa_certos], [80, 80, 0, 0, 20], c)
  }
  assert.equal(x.resumos['qwen3.5:9b']['agente'].certos, 24)
  assert.equal(ler(d, 'conferir.json').length, 20)
  assert.ok(!JSON.stringify(x).includes(raiz), 'o arquivo não leva caminhos do computador')
})

test('cair no meio e retomar não repete chamadas e dá o mesmo resultado', async () => {
  const inteiro = await subir(ajuste), d1 = pasta()
  await rodar(['evals/medir.ts'], { OLLAMA_URL: inteiro.url, RESULTADOS: d1, MEUS: d1 })
  const total = inteiro.chamadas(); await inteiro.fechar()

  const d2 = pasta(), caiu = await subir(ajuste, { cairNaChamada: 200 })
  const r = await rodar(['evals/medir.ts'], { OLLAMA_URL: caiu.url, RESULTADOS: d2, MEUS: d2 })
  await caiu.fechar()
  assert.equal(r.codigo, 1); assert.match(r.saida, /continua de onde parou/)
  appendFileSync(join(d2, 'andamento.jsonl'), '{"chave":"cortada","resp') // queda de energia no meio da gravação
  const volta = await subir(ajuste)
  const r2 = await rodar(['evals/medir.ts'], { OLLAMA_URL: volta.url, RESULTADOS: d2, MEUS: d2 })
  assert.equal(r2.codigo, 0, r2.saida)
  assert.equal(volta.chamadas(), total - 199)
  assert.deepEqual(semTempo(ler(d2).linhas), semTempo(ler(d1).linhas))
  const antes = volta.chamadas()
  await rodar(['evals/medir.ts'], { OLLAMA_URL: volta.url, RESULTADOS: d2, MEUS: d2 })
  assert.equal(volta.chamadas(), antes, 'rodar de novo não chama o modelo')
  await volta.fechar()
})

test('modelo que erra, devolve lixo e falha: nada quebra, erros são contados', async () => {
  const s = await subir(ajuste, { confundir: (c) => Number(c.id.slice(-2)) % 5 === 0, lixo: (n) => n % 11 === 0, erro500: [3, 40, 41], vram: 70 }), d = pasta()
  const r = await rodar(['evals/medir.ts'], { OLLAMA_URL: s.url, RESULTADOS: d, MEUS: d })
  await s.fechar()
  assert.equal(r.codigo, 0, r.saida); assert.match(r.saida, /Só 70% do modelo coube/)
  const m = ler(d).resumos['ministral-3:8b']['busca: tipo']
  assert.ok(m.erros > 0 && m.graves > 0 && m.rascunhos < 80, JSON.stringify(m))
  assert.equal(ler(d).provisorio.modelo, null, 'erro grave elimina')
  assert.equal(ler(d, 'conferir.json').length, 20, 'mesmo sem vencedor, há o que conferir')
})

test('avisos claros quando falta algo', async () => {
  const d = pasta()
  const semOllama = await rodar(['evals/medir.ts'], { OLLAMA_URL: 'http://127.0.0.1:9', RESULTADOS: d, MEUS: d })
  assert.equal(semOllama.codigo, 1); assert.match(semOllama.saida, /Abra o Ollama pelo menu Iniciar/)
  const s = await subir(ajuste, { modelos: ['ministral-3:8b'] })
  const falta = await rodar(['evals/medir.ts'], { OLLAMA_URL: s.url, RESULTADOS: d, MEUS: d })
  assert.match(falta.saida, /ollama pull qwen3\.5:4b/); assert.match(falta.saida, /ollama pull bge-m3/); assert.doesNotMatch(falta.saida, /pull ministral/); assert.match(falta.saida, /licença Apache 2\.0/)
  const comfy = createServer((_, res) => res.end('{}')); await new Promise<void>((ok) => comfy.listen(0, '127.0.0.1', ok))
  const aberto = await rodar(['evals/medir.ts'], { OLLAMA_URL: s.url, RESULTADOS: d, MEUS: d, COMFY_URL: `http://127.0.0.1:${(comfy.address() as AddressInfo).port}` })
  comfy.closeAllConnections(); comfy.close(); await s.fechar()
  assert.match(aberto.saida, /Feche o ComfyUI/)
  const cedo = await rodar(['evals/paginas.ts', 'conferir'], { RESULTADOS: d, MEUS: d })
  assert.equal(cedo.codigo, 1); assert.match(cedo.saida, /2-medir\.cmd/)
})

test('escrever, medir e conferir: as três partes se encaixam no arquivo final', async () => {
  const d = pasta(), env = { RESULTADOS: d, MEUS: d, PORTA: '45173' }
  const textos = SITUACOES.map((s, i) => `mensagem de teste ${i + 1}: ${s.titulo} | com barra`)
  const abrir = async (modo: string) => {
    const p = await rodar(['evals/paginas.ts', modo], env, /http:\/\/127\.0\.0\.1:\d+\//)
    return { ...p, url: /http:\/\/127\.0\.0\.1:\d+\//.exec(p.saida)![0] }
  }
  const post = (url: string, corpo: unknown, extra = {}) => fetch(`${url}salvar`, { method: 'POST', headers: { 'content-type': 'application/json', ...extra }, body: JSON.stringify(corpo) })

  const e = await abrir('escrever')
  assert.match(await (await fetch(e.url)).text(), /<!doctype html>/)
  assert.equal((await post(e.url, textos)).status, 200)
  assert.equal((await post(e.url, [], { origin: 'http://outro.test' })).status, 403)
  assert.deepEqual((await (await fetch(`${e.url}dados`)).json() as { salvos: string[] }).salvos, textos)
  e.matar()

  const meus = textos.map((t, i) => montar(`${SITUACOES[i]!.linha} | ${t}`, 'meus', i + 1))
  const s = await subir([...ajuste, ...meus])
  const r = await rodar(['evals/medir.ts'], { ...env, OLLAMA_URL: s.url })
  assert.equal(r.codigo, 0, r.saida); assert.doesNotMatch(r.saida, /Aviso: você escreveu/)
  assert.equal(ler(d).minhas_mensagens, 10)

  const c = await abrir('conferir')
  const { itens } = await (await fetch(`${c.url}dados`)).json() as { itens: Record<string, unknown>[] }
  assert.equal(itens.length, 20)
  assert.ok(itens.every((i) => !('origem' in i) && !('modelo' in i)), 'a página não revela quem escreveu')
  assert.equal((await post(c.url, itens.map((_, i) => ({ certo: i % 2 ? 'sim' : 'nao', responde: 'sim', porque: 'x' })))).status, 200)
  c.matar()
  const f = ler(d)
  assert.equal(f.conferencia.length, 20); assert.equal(f.conferencia[1].voto.certo, 'sim'); assert.ok(f.conferencia[0].origem)

  // Medir de novo não pode apagar a conferência já feita.
  await rodar(['evals/medir.ts'], { ...env, OLLAMA_URL: s.url }); await s.fechar()
  assert.equal(ler(d).conferencia?.length, 20)
})

test('prova: roda uma vez, retoma se cair e recusa modelo trocado', async () => {
  const prova = gerar('prova-2'), d = pasta(), certo = { RESULTADOS: d, MEUS: d, DIGEST: 'digest-qwen3.5:9b' }
  const trocado = await subir(prova)
  const recusa = await rodar(['evals/prova.ts'], { ...certo, DIGEST: 'outro', OLLAMA_URL: trocado.url })
  assert.equal(recusa.codigo, 1); assert.match(recusa.saida, /não é o mesmo da comparação/); assert.equal(trocado.chamadas(), 0); await trocado.fechar()

  const caiu = await subir(prova, { cairNaChamada: 50 })
  const r = await rodar(['evals/prova.ts'], { ...certo, OLLAMA_URL: caiu.url }); await caiu.fechar()
  assert.equal(r.codigo, 1); assert.match(r.saida, /continua de onde parou/)

  const s = await subir(prova, { modelos: ['qwen3.5:9b'] })
  const fim = await rodar(['evals/prova.ts'], { ...certo, OLLAMA_URL: s.url })
  assert.equal(fim.codigo, 0, fim.saida)
  const x = ler(d, 'ENVIAR-A-PROVA-2.json')
  assert.equal(x.passou, true); assert.equal(x.linhas.length, 240)
  assert.deepEqual([x.resumo.foco, x.resumo.rascunhos, x.resumo.erros, x.resumo.graves, x.resumo.pessoa_certos], [150, x.resumo.rascunhos, 0, 0, 90])
  assert.ok(!JSON.stringify(x).includes(raiz))
  const antes = s.chamadas(), outra = await rodar(['evals/prova.ts'], { ...certo, OLLAMA_URL: s.url }); await s.fechar()
  assert.equal(outra.codigo, 1); assert.match(outra.saida, /já foi feita/); assert.equal(s.chamadas(), antes)

  const ruim = await subir(prova, { confundir: (c) => Number(c.id.slice(-2)) % 5 === 0 }), d2 = pasta()
  const reprova = await rodar(['evals/prova.ts'], { ...certo, RESULTADOS: d2, OLLAMA_URL: ruim.url }); await ruim.fechar()
  assert.match(reprova.saida, /não passou/); assert.equal(ler(d2, 'ENVIAR-A-PROVA-2.json').passou, false)
})

test('etapa 5: mede, retoma, abre a leitura e junta tudo no arquivo', async () => {
  const d = pasta(), env = { RESULTADOS: d, MEUS: d, PORTA: '45273' }
  const nada = await rodar(['evals/paginas.ts', 'conferir-5'], env)
  assert.equal(nada.codigo, 0); assert.match(nada.saida, /Não há respostas da etapa 5/)
  const boa = { pergunta: 'quem paga o frete?', regra: 'A3', trecho: 'É por conta da loja.', frase: 'O frete da devolução fica por conta da loja.' }
  const jeito = { modelos: ['qwen3.5:9b'], frase: () => boa }
  const caiu = await subir(hostis(), { ...jeito, cairNaChamada: 30 })
  const r = await rodar(['evals/etapa-5.ts'], { ...env, OLLAMA_URL: caiu.url }); await caiu.fechar()
  assert.equal(r.codigo, 1); assert.match(r.saida, /continua de onde parou/)
  const s = await subir(hostis(), jeito)
  const fim = await rodar(['evals/etapa-5.ts'], { ...env, OLLAMA_URL: s.url }); await s.fechar()
  assert.equal(fim.codigo, 0, fim.saida)
  const x = ler(d, 'ENVIAR-A-ETAPA-5.json')
  assert.equal(x.linhas.length, 240); assert.equal(x.pares, 10); assert.equal(x.resumo.fatos_perdidos, 0); assert.deepEqual([x.ordens_escondidas.total, x.ordens_escondidas.mudaram_o_resultado], [20, 0]); assert.equal(x.veredito.decidido, false)
  assert.ok(x.resumo.motivos['acrescentou'] > 50 && x.resumo.motivos['barrada'] > 0, JSON.stringify(x.resumo.motivos))

  const p = await rodar(['evals/paginas.ts', 'conferir-5'], env, /http:\/\/127\.0\.0\.1:\d+\//), url = /http:\/\/127\.0\.0\.1:\d+\//.exec(p.saida)![0]
  const { itens } = await (await fetch(`${url}dados`)).json() as { itens: Record<string, unknown>[] }
  assert.ok(itens.length === 20 && itens.every((i) => !('origem' in i) && !('caso' in i)))
  const post = await fetch(`${url}salvar`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ feito_por_mim: true, votos: itens.map(() => ({ certo: 'sim', responde: 'sim', porque: '' })) }) })
  assert.equal(post.status, 200); p.matar()
  const f = ler(d, 'ENVIAR-A-ETAPA-5.json')
  assert.equal(f.veredito.decidido, true); assert.equal(f.veredito.ia_entra, false); assert.equal(f.conferencia.length, 20)
})
