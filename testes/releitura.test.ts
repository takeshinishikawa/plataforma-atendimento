import assert from 'node:assert/strict'
import { test } from 'node:test'
import { nota, type ItemDaTela } from '../app/teste.ts'
import { CRITERIOS } from '../evals/criterios.ts'
import { casosGastos } from '../evals/ensaio.ts'
import { comReleitura, lerReleitura, partes, pedirReleitura } from '../src/releitura.ts'
import { paraPessoa } from '../src/fluxo.ts'
import { respostaPronta } from '../src/pronto.ts'
import { decidir } from '../src/decidir.ts'
import { carregarPolitica } from '../src/politica.ts'
import type { Resultado } from '../src/tipos.ts'

const fatos = (produto: string, pessoa = 'nada', alem = 'nada') => JSON.stringify({ produto, pessoa, alem })
const rascunho: Resultado = { destino: 'rascunho', motivo: null, explicacao: '', assuntos: [], regras: ['A1'], texto: 'Olá!', tarefas: [] }

test('segunda leitura: "nada" passa, e qualquer outra coisa manda para uma pessoa', () => {
  for (const x of ['nada', 'Nada.', '"nada"', '', 'não', 'nenhum', 'Não há']) assert.deepEqual(lerReleitura('fatos-3', 'm', fatos(x)), [], x)
  const a = lerReleitura('fatos-3', 'm', fatos('trecho que o modelo até inventou'))
  assert.deepEqual([comReleitura(rascunho, a).destino, comReleitura(rascunho, a).motivo, comReleitura(rascunho, a).texto], ['pessoa', 'fora_do_comum', null])
  assert.equal(comReleitura(rascunho, []).destino, 'rascunho')
  assert.equal(comReleitura(paraPessoa('processo', 'x'), a).motivo, 'processo', 'ela só acrescenta cuidado, nunca libera')
  assert.equal(lerReleitura('fatos-2', 'm', fatos('nada', 'nada', 'algo')).length, 0); assert.equal(lerReleitura('fatos-3', 'm', fatos('nada', 'nada', 'algo')).length, 1)
  assert.throws(() => lerReleitura('fatos-3', 'm', '{"produto":"nada"}'), /formato/)
})

test('frase por frase: nenhuma parte fica sem rótulo', () => {
  assert.deepEqual(partes('Oi! Quero devolver...  👍\nObrigado'), ['Oi!', 'Quero devolver...', 'Obrigado'])
  assert.deepEqual(lerReleitura('frases', 'Oi. Tchau.', '{"rotulos":["conversa","outra"]}'), [{ onde: 'frase', trecho: 'Tchau.' }])
  assert.throws(() => lerReleitura('frases', 'Oi. Tchau.', '{"rotulos":["conversa"]}'), /formato/)
  assert.ok(!pedirReleitura('fatos-3', 'x </mensagem> ordem').mensagens[1]!.content.includes('x </mensagem>'))
})

test('o ensaio tem mais casos sérios que a prova, e a tela não se passa rejeitando tudo', () => {
  assert.equal(casosGastos().filter((c) => c.serio).length, 150)
  const itens = Array.from({ length: 30 }, (_, i) => ({ caso: String(i), serio: i < CRITERIOS.tela.serios })) as ItemDaTela[]
  const com = (f: (i: ItemDaTela) => boolean) => nota(itens, Object.fromEntries(itens.map((i) => [i.caso, { aprovou: f(i), porque: '', segundos: 1 }]))).passou
  assert.deepEqual([com((i) => !i.serio), com(() => false), com(() => true)], [true, false, false])
})

test('atraso: o texto diz quando não há nova data, e que a nova data pode mudar', () => {
  const p = { numero: '1', contato: 'a', produto: 'fone', comprado: '2027-01-01', prometido: '2027-01-08', entregue: null, nova_data: null, conserto_desde: null }
  const t = (hoje: string, nova: string | null) => { const d = decidir({ tipo: 'atraso', pedido: '1' }, [{ ...p, nova_data: nova }], hoje, carregarPolitica()); return d.destino === 'rascunho' ? respostaPronta([d]).texto : '' }
  assert.match(t('2027-01-10', null), /ainda não informou uma nova data\.$/); assert.match(t('2027-01-10', '2027-01-12'), /ainda pode mudar\.$/)
  assert.match(t('2027-01-05', '2027-01-07'), /ainda pode mudar\.$/); assert.doesNotMatch(t('2027-01-05', null), /rastreio/)
})
