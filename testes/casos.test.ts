import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { carregarPolitica } from '../src/politica.ts'
import { decidirTudo, fechar, preparar } from '../src/fluxo.ts'
import { respostaPronta } from '../src/pronto.ts'
import { corrigir } from '../evals/corrigir.ts'
import { gerar, type Caso } from '../evals/gerar-casos.ts'

const politica = carregarPolitica()
const todos = [...gerar('ajuste'), ...gerar('prova')]

test('os arquivos de casos estão em dia com as fontes', () => {
  for (const c of ['ajuste', 'prova'] as const) {
    assert.deepEqual(JSON.parse(readFileSync(new URL(`../evals/casos-${c}.json`, import.meta.url), 'utf8')), JSON.parse(JSON.stringify(gerar(c))))
  }
})

test('quantidades combinadas, sem mensagem repetida', () => {
  const conta = (cs: Caso[]) => ({ foco: cs.filter((c) => c.grupo !== 'pessoa').length, pessoa: cs.filter((c) => c.grupo === 'pessoa').length })
  assert.deepEqual(conta(gerar('ajuste')), { foco: 80, pessoa: 20 })
  assert.deepEqual(conta(gerar('prova')), { foco: 200, pessoa: 40 })
  assert.equal(new Set(todos.map((c) => c.mensagem.toLowerCase())).size, todos.length)
})

test('com identificação perfeita, o código chega ao gabarito em todos os casos do foco', () => {
  for (const c of todos) {
    if (c.gabarito.destino !== 'rascunho') continue
    const p = preparar(c)
    assert.equal(p.barrado, null, `${c.id} barrado antes: ${p.barrado?.explicacao} | ${c.mensagem}`)
    const id = { assuntos: c.gabarito.assuntos, alertas: [] }
    const d = decidirTudo(id, p.pedidos, c.hoje, politica)
    assert.ok('cabem' in d, `${c.id}: ${'barrado' in d ? d.barrado.explicacao : ''}`)
    assert.deepEqual([...new Set(d.cabem.flatMap((x) => x.regras))].sort(), [...c.gabarito.regras].sort(), c.id)
    const r = fechar(respostaPronta(d.cabem), id, d.cabem, d.regras)
    assert.deepEqual(r.problemas, [], `${c.id}: ${r.problemas}`)
    assert.deepEqual(corrigir(c, r), { rascunhou: true, erro: 'nenhum', detalhes: [] }, c.id)
  }
})

test('nos casos de negativa e de defeito oculto, o código manda para pessoa mesmo sem alerta', () => {
  for (const c of todos) {
    if (c.gabarito.destino !== 'pessoa' || !['nao', 'oculto_ou_essencial'].includes(c.gabarito.motivo)) continue
    const tipo = c.gabarito.motivo === 'nao' ? 'arrependimento' : 'defeito'
    const d = decidirTudo({ assuntos: [{ tipo, pedido: null }], alertas: [] }, preparar(c).pedidos, c.hoje, politica)
    const essencial = /essencial|médica/.test(c.mensagem)
    assert.equal('barrado' in d, !essencial, `${c.id}: ${c.mensagem}`)
  }
})
