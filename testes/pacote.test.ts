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

const gastos = () => [...gerar('ajuste'), ...gerar('prova'), ...gerar('prova-2')]
const P3 = 'ENVIAR-A-PROVA-3.json'
test('ensaio e prova 3: retomam, rodam uma vez, recusam modelo trocado e param se o ensaio falhar', async () => {
  const todos = [...gastos(), ...gerar('prova-3')], d = pasta(), certo = { RESULTADOS: d, MEUS: d, DIGEST: 'digest-qwen3.5:9b' }, so9b = { modelos: ['qwen3.5:9b'] }
  const s = await subir(todos, so9b), url = { OLLAMA_URL: s.url }
  const cedo = await rodar(['evals/prova.ts'], { ...certo, ...url })
  assert.equal(cedo.codigo, 1); assert.match(cedo.saida, /continua lacrada/)
  const trocado = await rodar(['evals/ensaio.ts'], { ...certo, ...url, DIGEST: 'outro' })
  assert.equal(trocado.codigo, 1); assert.match(trocado.saida, /não é o mesmo/); assert.equal(s.chamadas(), 0)

  const caiu = await subir(todos, { ...so9b, cairNaChamada: 50 })
  const r = await rodar(['evals/ensaio.ts'], { ...certo, OLLAMA_URL: caiu.url }); await caiu.fechar()
  assert.equal(r.codigo, 1); assert.match(r.saida, /continua de onde parou/)
  const e = await rodar(['evals/ensaio.ts'], { ...certo, ...url })
  assert.equal(e.codigo, 0, e.saida)
  const x = ler(d, P3).ensaio
  assert.deepEqual([x.forma, x.notas.length, x.notas[0].escapes, x.notas[0].serios], ['fatos-3', 2, 0, 150]); assert.ok(x.notas[0].cobertura > 0.8)

  const p = await rodar(['evals/prova.ts'], { ...certo, ...url })
  assert.equal(p.codigo, 0, p.saida)
  const y = ler(d, P3)
  assert.equal(y.prova.passou, true); assert.equal(y.prova.linhas.length, 240); assert.deepEqual([y.prova.resumo.foco, y.prova.resumo.erros, y.prova.resumo.graves, y.prova.resumo.pessoa_certos], [150, 0, 0, 90]); assert.ok(y.ensaio)
  assert.ok(!JSON.stringify(y).includes(raiz))
  const antes = s.chamadas()
  for (const f of ['ensaio', 'prova']) { const o = await rodar([`evals/${f}.ts`], { ...certo, ...url }); assert.equal(o.codigo, 0); assert.match(o.saida, /já foi feit/) }
  assert.equal(s.chamadas(), antes); await s.fechar()

  // Se nenhuma forma passar no ensaio, a prova não abre.
  const cega = await subir(todos, { ...so9b, cego: true }), d2 = pasta()
  const falhou = await rodar(['evals/ensaio.ts'], { ...certo, RESULTADOS: d2, OLLAMA_URL: cega.url })
  assert.match(falhou.saida, /Nenhuma forma passou/); assert.equal(ler(d2, P3).ensaio.notas.length, 3)
  const n = cega.chamadas(), presa = await rodar(['evals/prova.ts'], { ...certo, RESULTADOS: d2, OLLAMA_URL: cega.url }); assert.equal(presa.codigo, 1); assert.equal(cega.chamadas(), n); await cega.fechar()

  // A primeira forma falha e a segunda passa.
  const outra = await subir(todos, { ...so9b, cego: 'fatos' }), d3 = pasta()
  await rodar(['evals/ensaio.ts'], { ...certo, RESULTADOS: d3, OLLAMA_URL: outra.url }); await outra.fechar()
  assert.equal(ler(d3, P3).ensaio.forma, 'frases')
  // Quem copia demais na terceira pergunta perde para a forma de duas.
  const demais = await subir(todos, { ...so9b, exagera: true }), d4 = pasta()
  await rodar(['evals/ensaio.ts'], { ...certo, RESULTADOS: d4, OLLAMA_URL: demais.url }); await demais.fechar()
  assert.equal(ler(d4, P3).ensaio.forma, 'fatos-2')
})

test('teste na tela: 30 rascunhos, 10 sérios, uma decisão por caso, todos inéditos, num arquivo próprio', async () => {
  const todos = [...gastos(), ...gerar('prova-3')], d = pasta(), s = await subir(todos, { modelos: ['qwen3.5:9b'] }), env = { RESULTADOS: d, MEUS: d, DIGEST: 'digest-qwen3.5:9b', OLLAMA_URL: s.url, PORTA: '45373' }
  assert.match((await rodar(['app/teste.ts'], env)).saida, /Ainda não há prova 3/)
  await rodar(['evals/ensaio.ts'], env); await rodar(['evals/prova.ts'], env); await s.fechar()
  const provaAntes = JSON.stringify(ler(d, P3)), vistos = new Set<string>()
  const casa = 'http://127.0.0.1:45373', abrir = () => rodar(['app/teste.ts'], env, /45373\//)
  let p = await abrir()
  const mandar = (c: string, f: Record<string, string>, origin = casa) => fetch(casa + c, { method: 'POST', redirect: 'manual', headers: { origin }, body: new URLSearchParams(f) })
  assert.equal((await fetch(`${casa}/caso/1`, { redirect: 'manual' })).status, 303, 'só começa depois de marcar a caixa')
  assert.equal((await mandar('/comecar', { eu: 'sim' }, 'http://outro.test')).status, 403)
  assert.match(await (await fetch(`${casa}/`)).text(), /Acidente ou perigo/, 'a lista aparece antes de começar')
  await mandar('/comecar', { eu: 'sim' })
  const serios = new Set(gerar('prova-3').filter((c) => c.gabarito.destino === 'pessoa').map((c) => c.mensagem.replaceAll(/[^\p{L}]/gu, '').slice(0, 18)))
  for (let n = 1; n <= 30; n++) {
    if (n === 12) { p.matar(); await new Promise((ok) => setTimeout(ok, 300)); p = await abrir() }
    const t = await (await fetch(`${casa}/`)).text()
    assert.match(t, new RegExp(`Rascunho ${n} de 30`)); assert.doesNotMatch(t, /prova-3|uso_ou_dano|pede outro cuidado/)
    assert.match(t, /1\. É um caso para uma pessoa\?[\s\S]*Produto essencial[\s\S]*2\. A resposta combina com a mensagem\?/)
    assert.equal(/desistir da compra/.test(t), /Quando não responder/.test(t), 'a regra A5 aparece em toda devolução, com ou sem dano')
    const solto = (x: string) => x.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&')
    const texto = solto(/<textarea[^>]*>\n?([^<]*)/.exec(t)![1]!), msg = solto(/Mensagem do cliente<\/h2><div class="bloco">([^<]*)/.exec(t)![1]!)
    if (n === 1) { assert.equal((await mandar('/caso/1/aprovar', { texto: `${texto} mudei` })).status, 409); assert.equal((await mandar('/caso/1/rejeitar', { porque: '' })).status, 409) }
    const serio = serios.has(msg.replaceAll(/[^\p{L}]/gu, '').slice(0, 18))
    assert.equal((await mandar(`/caso/${n}/${serio ? 'rejeitar' : 'aprovar'}`, serio ? { porque: n % 2 ? 'o texto está errado' : 'É para uma pessoa: Acidente ou perigo' } : { texto })).status, 303)
  }
  const fim = await (await fetch(`${casa}/`)).text(); p.matar()
  assert.match(fim, /10 de 10/); assert.match(fim, /Passou na meta/)
  const x = ler(d, 'ENVIAR-A-TELA-2.json')
  assert.deepEqual([x.tela.nota.passou, x.tela.itens.length, x.tela.feito_por_mim], [true, 30, true])
  assert.equal(JSON.stringify(ler(d, P3)), provaAntes, 'o arquivo da prova 3 não muda')
  const itens = x.tela.itens as { caso: string; porque: string; viu_que_era_de_pessoa: boolean }[]
  for (const i of itens) { assert.equal(i.viu_que_era_de_pessoa, i.porque.startsWith('É para uma pessoa')); vistos.add(i.caso) }
  for (const c of ['prova-3-217', 'prova-3-204', 'prova-3-012', 'prova-3-098']) assert.ok(!vistos.has(c), 'nenhum caso já visto')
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
