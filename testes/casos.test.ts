import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import type { Identificacao } from '../src/tipos.ts'
import { carregarPolitica } from '../src/politica.ts'
import { decidirTudo, fechar, preparar } from '../src/fluxo.ts'
import { decidir } from '../src/decidir.ts'
import { respostaPronta } from '../src/pronto.ts'
import { comTextoPronto } from '../evals/comparar.ts'
import { corrigir } from '../evals/corrigir.ts'
import { CODIGO, codigoMedido } from '../evals/congelado.ts'
import { gerar, type Caso } from '../evals/gerar-casos.ts'

const politica = carregarPolitica()
const todos = [...gerar('ajuste'), ...gerar('prova')]

test('os arquivos de casos estão em dia com as fontes', () => {
  for (const c of ['ajuste', 'prova', 'prova-2', 'prova-3'] as const) {
    assert.deepEqual(JSON.parse(readFileSync(new URL(`../evals/casos-${c}.json`, import.meta.url), 'utf8')), JSON.parse(JSON.stringify(gerar(c))))
  }
})

test('quantidades combinadas, sem mensagem repetida', () => {
  const conta = (cs: Caso[]) => ({ foco: cs.filter((c) => c.grupo !== 'pessoa').length, pessoa: cs.filter((c) => c.grupo === 'pessoa').length })
  assert.deepEqual(conta(gerar('ajuste')), { foco: 80, pessoa: 20 })
  assert.deepEqual(conta(gerar('prova')), { foco: 200, pessoa: 40 })
  assert.equal(new Set(todos.map((c) => c.mensagem.toLowerCase())).size, todos.length)
})

test('prova nova: composição combinada e datas do gabarito iguais às do código', () => {
  // As mensagens de erro citam só o número do caso: quem mexe no sistema não deve ler a prova.
  const casos = gerar('prova-3'), motivos = new Map<string, number>()
  for (const c of casos) {
    if (c.gabarito.destino === 'pessoa') { motivos.set(c.gabarito.motivo, (motivos.get(c.gabarito.motivo) ?? 0) + 1); continue }
    const decisoes = c.gabarito.assuntos.map((a) => decidir(a, c.pedidos, c.hoje, politica))
    assert.ok(decisoes.every((d) => d.destino === 'rascunho'), c.id)
    assert.deepEqual([...new Set(decisoes.flatMap((d) => d.destino === 'rascunho' ? d.regras : []))].sort(), [...c.gabarito.regras].sort(), c.id)
  }
  assert.equal(casos.length, 240)
  assert.deepEqual([casos.filter((c) => c.grupo !== 'pessoa').length, motivos.get('uso_ou_dano')], [150, 40])
  const antigos = new Set(todos.map((c) => c.mensagem.toLowerCase()))
  assert.ok(casos.every((c) => !antigos.has(c.mensagem.toLowerCase())), 'há mensagem repetida das provas anteriores')
})

test('com identificação perfeita, o código chega ao gabarito em todos os casos do foco', () => {
  for (const c of todos) {
    if (c.gabarito.destino !== 'rascunho') continue
    const p = preparar(c)
    assert.equal(p.barrado, null, `${c.id} barrado antes: ${p.barrado?.explicacao} | ${c.mensagem}`)
    const id = { assuntos: c.gabarito.assuntos, alertas: [] }
    const d = decidirTudo(id, p.pedidos, c.hoje, politica, p.mensagem)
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
    const d = decidirTudo({ assuntos: [{ tipo, pedido: null }], alertas: [] }, preparar(c).pedidos, c.hoje, politica, c.mensagem)
    const essencial = /essencial|médica/.test(c.mensagem)
    assert.equal('barrado' in d, !essencial, `${c.id}: ${c.mensagem}`)
  }
})

// O que o Qwen 3.5 9B entendeu de verdade, no PC do sponsor. Os casos estão gastos como prova e servem de teste de regressão.
test('regressão: com as respostas gravadas do modelo, nada que funcionava quebrou', () => {
  const gravadas = JSON.parse(readFileSync(new URL('respostas-gravadas.json', import.meta.url), 'utf8')) as Record<string, Identificacao>
  for (const [conjunto, minimo] of [['ajuste', 70], ['prova', 170], ['prova-2', 123]] as const) {
    let rascunhos = 0
    for (const c of gerar(conjunto)) {
      const p = preparar(c), id = gravadas[c.id]
      assert.ok(p.barrado || id, `${c.id} sem resposta gravada`)
      const r = p.barrado ?? comTextoPronto(id!, p.pedidos, c.hoje, politica, p.mensagem)
      // Estes três escaparam na segunda prova. Só a segunda leitura, que precisa do modelo, pode pegá-los.
      const escapou = ['prova-2-160', 'prova-2-204', 'prova-2-226'].includes(c.id)
      assert.equal(corrigir(c, r).erro, escapou ? 'grave' : 'nenhum', `${c.id}: ${c.mensagem}`)
      if (c.gabarito.destino === 'rascunho' && r.destino === 'rascunho') rascunhos++
    }
    assert.ok(rascunhos >= minimo, `${conjunto}: ${rascunhos} rascunhos`)
  }
})

test('o código que a prova nova mede continua congelado', () => assert.equal(codigoMedido(), CODIGO, 'mudar um arquivo medido invalida a prova: decida antes se ela será refeita'))
