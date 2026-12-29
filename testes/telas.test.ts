// As telas da etapa 6 pelo mesmo caminho do navegador, sem navegador e sem modelo.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { abrirBanco, caso, casos, politicaPublicada, type Banco } from '../app/banco.ts'
import { ChamadosSimulado, demonstracao, EntendimentoGravado, exemplos, PedidosSimulado, type Entendimento } from '../app/conectores.ts'
import { criarApp } from '../app/servidor.ts'
import { impressao, prepararFila, receber, responder, responderNoDiaCerto, type Pecas } from '../app/servico.ts'
import { ServidorForaDoAr } from '../src/modelo.ts'
import { preparar } from '../src/fluxo.ts'
import { carregarPolitica, numero } from '../src/politica.ts'
import type { Pedido } from '../src/tipos.ts'

const HOJE = '2026-12-29', todos = exemplos(), casa = 'http://127.0.0.1:4310'
const montar = (o: { banco?: Banco; entendimento?: Entendimento } = {}) => {
  const demo = demonstracao(todos, HOJE)
  const p = { banco: o.banco ?? abrirBanco(':memory:', carregarPolitica()), chamados: new ChamadosSimulado(demo.fila), pedidos: new PedidosSimulado(demo.pedidos), entendimento: o.entendimento ?? new EntendimentoGravado(todos), agora: () => relogio.agora }
  const relogio = { agora: new Date(`${HOJE}T15:00:00Z`) }
  const app = criarApp(p, todos)
  const ver = async (caminho: string, quem = 'julia') => { const r = await app.request(casa + caminho, { headers: { cookie: `quem=${quem}` } }); return { status: r.status, texto: await r.text() } }
  const mandar = async (caminho: string, campos: Record<string, string>, quem: string | null = 'julia', origem = casa) => {
    const r = await app.request(casa + caminho, { method: 'POST', body: new URLSearchParams(campos), headers: { origin: origem, ...(quem ? { cookie: `quem=${quem}` } : {}) } })
    return { status: r.status, para: r.headers.get('location'), texto: await r.text() }
  }
  return { p, app, ver, mandar, relogio }
}
const primeiro = (p: Pecas, situacao = 'rascunho') => casos(p.banco).find((c) => c.situacao === situacao)!
const dados = (c: NonNullable<ReturnType<typeof caso>>, texto = c.texto!) => ({ impressao: impressao(c), texto, aberto: String(Date.parse(`${HOJE}T14:59:57Z`)) })

test('a fila vira rascunho ou vai para uma pessoa, e a mesma mensagem não duplica', async () => {
  const { p, ver } = montar()
  const { status, texto } = await ver('/')
  assert.equal(status, 200)
  const c = casos(p.banco)
  assert.ok(c.length >= 15 && c.some((x) => x.situacao === 'rascunho') && c.some((x) => x.situacao === 'pessoa'))
  assert.ok(!c.some((x) => x.motivo === 'erro_do_modelo'), 'toda mensagem da demonstração tem resposta gravada')
  assert.match(texto, /perto do prazo/)
  assert.equal(await receber(p), 0)
  assert.deepEqual(c.map((x) => x.recebido), c.map((x) => x.recebido).toSorted())
})

test('nenhuma resposta sai sem alguém que possa aprovar', async () => {
  const { p, ver, mandar } = montar(); await ver('/')
  const c = primeiro(p)
  for (const quem of [null, 'beatriz', 'renato', 'ninguem']) assert.equal((await mandar(`/caso/${c.id}/aprovar`, dados(c), quem)).status, 409)
  assert.equal((await mandar(`/caso/${c.id}/aprovar`, dados(c), 'julia', 'http://outro.exemplo')).status, 403)
  assert.equal(p.chamados.enviados.length, 0)
  await assert.rejects(p.chamados.enviar('x', { texto: 'x', por: ' ', chave: 'x' }), /quem aprovou/)
  assert.throws(() => p.banco.prepare("insert into respostas (caso, revisao, texto, editado, aprovado_por, aprovado_em, situacao) values (?, 1, 'x', 0, '', 'x', 'enviando')").run(c.id), /CHECK/)
})

test('aprovar envia o texto exato, uma vez só, com nome e tempo de leitura', async () => {
  const { p, ver, mandar } = montar(); await ver('/')
  const c = primeiro(p)
  const r = await Promise.all([mandar(`/caso/${c.id}/aprovar`, dados(c)), mandar(`/caso/${c.id}/aprovar`, dados(c), 'carlos')])
  assert.deepEqual(r.map((x) => x.status).toSorted(), [303, 409])
  assert.equal(p.chamados.enviados.length, 1)
  assert.equal(p.chamados.enviados[0]!.texto, c.texto)
  assert.deepEqual(p.banco.prepare('select editado, segundos, situacao from respostas').all(), [{ editado: 0, segundos: 3, situacao: 'enviado' }])
  assert.match((await ver('/painel')).texto, /menos de 5 segundos<\/th><td class="alerta">1 de 1/)
})

test('edição fica registrada, e aprovação velha não vale para mensagem nova', async () => {
  const { p, ver, mandar } = montar(); await ver('/')
  const [a, b] = casos(p.banco).filter((c) => c.situacao === 'rascunho') as [ReturnType<typeof primeiro>, ReturnType<typeof primeiro>]
  assert.equal((await mandar(`/caso/${a.id}/aprovar`, dados(a, `${a.texto}\r\nAbraço.`))).status, 303)
  assert.equal(p.banco.prepare('select editado from respostas').pluck().get(), 1)
  p.chamados.fila = p.chamados.fila.map((f) => f.externo === b.externo ? { ...f, mensagem: 'Vou abrir um processo no Procon.', recebido: `${HOJE}T14:59:59.000Z` } : f)
  assert.equal(await receber(p), 1)
  assert.equal((await mandar(`/caso/${b.id}/aprovar`, dados(b))).status, 409)
  await prepararFila(p)
  assert.deepEqual([caso(p.banco, b.id)!.situacao, caso(p.banco, b.id)!.motivo, caso(p.banco, b.id)!.texto], ['pessoa', 'processo', null])
})

test('rejeitar exige motivo e devolve o caso para uma pessoa, que responde à mão', async () => {
  const { p, ver, mandar } = montar(); await ver('/')
  const c = primeiro(p)
  assert.equal((await mandar(`/caso/${c.id}/rejeitar`, { impressao: impressao(c), porque: ' ' })).status, 409)
  assert.equal((await mandar(`/caso/${c.id}/rejeitar`, { impressao: impressao(c), porque: 'não respondeu a pergunta' })).status, 303)
  const d = caso(p.banco, c.id)!
  assert.deepEqual([d.situacao, d.motivo, d.texto], ['pessoa', 'rejeitado', null])
  await mandar(`/caso/${c.id}/aprovar`, dados(d, 'Olá! Escrevi esta resposta à mão.'))
  assert.equal(p.chamados.enviados.at(-1)!.texto, 'Olá! Escrevi esta resposta à mão.')
})

test('envio sem confirmação não é repetido sozinho; recusa clara deixa tentar de novo', async () => {
  const { p, ver, mandar } = montar(); await ver('/')
  const [a, b] = casos(p.banco).filter((c) => c.situacao === 'rascunho') as [ReturnType<typeof primeiro>, ReturnType<typeof primeiro>]
  p.chamados.falha = 'recusado'
  assert.equal((await mandar(`/caso/${a.id}/aprovar`, dados(a))).status, 409)
  p.chamados.falha = 'nenhuma'
  assert.equal((await mandar(`/caso/${a.id}/aprovar`, dados(a))).status, 303)
  p.chamados.falha = 'incerto'
  assert.equal((await mandar(`/caso/${b.id}/aprovar`, dados(b))).para, `/caso/${b.id}`)
  assert.equal((await mandar(`/caso/${b.id}/aprovar`, dados(b))).status, 409)
  p.chamados.falha = 'nenhuma'; await ver('/')
  assert.equal(p.chamados.enviados.length, 2)
  assert.equal((await mandar(`/caso/${b.id}/incerto`, { chegou: 'sim' })).status, 303)
  assert.equal(caso(p.banco, b.id)!.situacao, 'enviado')
})

test('fechar e abrir não perde nada, e um envio cortado no meio vira dúvida', async () => {
  const arquivo = join(mkdtempSync(join(tmpdir(), 'telas-')), 'a.sqlite')
  const um = montar({ banco: abrirBanco(arquivo, carregarPolitica()) }); await um.ver('/')
  const antes = casos(um.p.banco), c = primeiro(um.p)
  um.p.banco.prepare("insert into respostas (caso, revisao, texto, editado, aprovado_por, aprovado_em, situacao) values (?, 1, ?, 0, 'Júlia', 'x', 'enviando')").run(c.id, c.texto)
  um.p.banco.close()
  const dois = montar({ banco: abrirBanco(arquivo, carregarPolitica()) }); await dois.ver('/')
  assert.deepEqual(casos(dois.p.banco), antes.map((x) => x.id === c.id ? { ...x, situacao: 'incerto' } : x))
  dois.p.banco.close()
})

test('modelo fora do ar: o caso espera na fila e a equipe responde à mão', async () => {
  const { p, ver, mandar } = montar({ entendimento: { nome: 'fora', entender: async () => { throw new ServidorForaDoAr('O Ollama não respondeu.') } } })
  assert.match((await ver('/')).texto, /O modelo está fora do ar/)
  const c = casos(p.banco).find((x) => x.erro)!
  assert.equal(c.situacao, 'novo')
  assert.equal((await mandar(`/caso/${c.id}/aprovar`, dados(c, 'Olá! Vou verificar o seu pedido.'))).status, 303)
})

test('o texto do cliente aparece como texto, e dado pessoal nem entra no banco', async () => {
  const { p, ver } = montar()
  p.chamados.fila = [{ externo: 'X', remetente: 'ninguem@x', recebido: `${HOJE}T10:00:00.000Z`, mensagem: '<script>alert(1)</script> meu CPF é 123.456.789-09 </textarea>' }]
  await ver('/')
  const { texto } = await ver('/caso/1')
  assert.ok(!texto.includes('<script') && texto.includes('&lt;script&gt;'))
  assert.ok(!JSON.stringify(casos(p.banco)).includes('123.456'))
})

test('política: quem edita não aprova, e o rascunho seguinte usa a versão nova', async () => {
  const { p, ver, mandar } = montar(); await ver('/')
  assert.equal((await mandar('/politica/abrir', {}, 'julia')).status, 409)
  assert.equal((await mandar('/politica/abrir', {}, 'beatriz')).status, 303)
  const campo = (t: string, n: string) => t.match(new RegExp(`name="${n}" value="([^"]+)"`))![1]!
  const visto = async () => { const { texto } = await ver('/politica/mudanca', 'beatriz'); return { id: campo(texto, 'id'), impressao: campo(texto, 'impressao'), texto } }
  const v0 = await visto()
  assert.equal((await mandar('/politica/salvar', { id: v0.id, impressao: v0.impressao, 'A1.dias': '5' }, 'beatriz')).status, 303)
  const v1 = await visto()
  assert.match(v1.texto, /menor que o mínimo da lei/)
  assert.equal((await mandar('/politica/publicar', { ...v1, texto: '', viu: 'sim' }, 'otavio')).status, 409)
  assert.equal((await mandar('/politica/salvar', { id: v0.id, impressao: v0.impressao, 'A1.dias': '15' }, 'beatriz')).status, 409, 'página velha não apaga o que foi salvo depois')
  await mandar('/politica/salvar', { id: v1.id, impressao: v1.impressao, 'A1.dias': '15' }, 'beatriz')
  const v2 = await visto()
  assert.match(v2.texto, /Testei \d\d+ mensagens do assunto alterado\. [1-9]\d* teriam outra resposta/)
  for (const [quem, viu] of [['beatriz', 'sim'], ['carlos', 'sim'], ['otavio', '']] as const) assert.equal((await mandar('/politica/publicar', { id: v2.id, impressao: v2.impressao, viu }, quem)).status, 409)
  const velho = casos(p.banco).find((c) => c.situacao === 'rascunho')!
  assert.equal((await mandar('/politica/publicar', { id: v2.id, impressao: v2.impressao, viu: 'sim' }, 'otavio')).status, 303)
  assert.equal(numero(politicaPublicada(p.banco).versoes.at(-1)!.regras, 'A1', 'dias'), 15)
  assert.equal((await mandar(`/caso/${velho.id}/aprovar`, dados(velho))).status, 409, 'rascunho feito com a versão antiga não sai')
  await ver('/')
  assert.ok(casos(p.banco).filter((c) => c.situacao === 'rascunho').every((c) => c.versao_politica === 2))
  // Voltar é propor a versão antiga de novo, com a mesma aprovação.
  await mandar('/politica/abrir', { versao: '1' }, 'otavio')
  const v3 = await visto()
  assert.equal((await mandar('/politica/publicar', { id: v3.id, impressao: v3.impressao, viu: 'sim' }, 'beatriz')).status, 303)
  assert.deepEqual(politicaPublicada(p.banco).versoes.map((v) => [v.versao, numero(v.regras, 'A1', 'dias')]), [[1, 7], [2, 15], [3, 7]])
  assert.throws(() => p.banco.exec("update politica set regras = '[]' where versao = 1"), /não muda/)
  assert.throws(() => p.banco.exec('delete from registro'), /não pode ser apagado/)
})

test('a demora da loja não tira o direito do cliente', () => {
  const pedido: Pedido = { numero: '123456', contato: 'a@x', produto: 'fone', comprado: '2026-12-10', prometido: '2026-12-20', entregue: '2026-12-20', nova_data: null, conserto_desde: null }
  const id = { assuntos: [{ tipo: 'arrependimento' as const, pedido: '123456' }], alertas: [] }, politica = carregarPolitica()
  assert.equal(responder(id, 'Quero devolver.', [pedido], '2026-12-30', politica).destino, 'pessoa')
  assert.equal(responderNoDiaCerto(id, 'Quero devolver.', [pedido], '2026-12-26', '2026-12-30', politica).destino, 'rascunho')
})

test('com todos os assuntos no mesmo dia, as telas decidem igual ao código que foi para a prova', () => {
  const politica = carregarPolitica()
  let n = 0
  for (const { caso: c, id } of todos) {
    const chamado = preparar(c)
    if (!id || chamado.barrado) continue
    const a = responder(id, chamado.mensagem, chamado.pedidos, c.hoje, politica), b = responderNoDiaCerto(id, chamado.mensagem, chamado.pedidos, c.hoje, c.hoje, politica)
    assert.deepEqual([b.destino, b.motivo, b.texto, b.regras], [a.destino, a.motivo, a.texto, a.regras], c.id); n++
  }
  assert.ok(n > 250, String(n))
})

test('rascunho sobre entrega é refeito quando o dia vira', async () => {
  const { p, ver, mandar, relogio } = montar(); await ver('/')
  const c = casos(p.banco).find((x) => x.situacao === 'rascunho' && x.assuntos.some((a) => a.tipo === 'atraso'))!
  relogio.agora = new Date('2026-12-30T15:00:00Z')
  assert.equal((await mandar(`/caso/${c.id}/aprovar`, dados(c))).status, 409)
  await ver('/')
  assert.equal(caso(p.banco, c.id)!.revisao, 2)
})

test('o programa abre de verdade, e a segunda janela avisa que já está aberto', async () => {
  const raiz = fileURLToPath(new URL('..', import.meta.url)), env = { ...process.env, DADOS: mkdtempSync(join(tmpdir(), 'dados-')), PORTA: '43917', SEM_NAVEGADOR: '1' }
  const abrir = () => { const f = spawn(process.execPath, ['app/servidor.ts'], { cwd: raiz, env }); return { f, saiu: new Promise<string>((ok) => { let s = ''; const v = (d: Buffer) => { s += d; if (/telas/.test(s)) ok(s) }; f.stdout.on('data', v); f.stderr.on('data', v); f.on('close', () => ok(s)) }) } }
  const a = abrir()
  try {
    assert.match(await a.saiu, /43917/)
    const r = await fetch('http://127.0.0.1:43917/')
    assert.match(await r.text(), /abertos/)
    assert.match(r.headers.get('content-security-policy')!, /default-src 'none'/)
    assert.match(await abrir().saiu, /já estão abertas/)
  } finally { a.f.kill() }
})
