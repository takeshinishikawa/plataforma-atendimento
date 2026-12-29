import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { diasEntre, porExtenso, somarDias } from '../src/datas.ts'
import { decidir } from '../src/decidir.ts'
import { estaEmDia } from '../src/gerar-politica.ts'
import { decidirTudo, fechar, preparar } from '../src/fluxo.ts'
import { carregarPolitica, numero, preencher, problemas, regrasDoPedido, type Politica } from '../src/politica.ts'
import { respostaPronta } from '../src/pronto.ts'
import { pedirRascunho } from '../src/redigir.ts'
import { tirarDadosPessoais } from '../src/dados-pessoais.ts'
import { alertasPorPalavra } from '../src/alertas.ts'
import { conferir } from '../src/conferir.ts'
import type { Assunto, Pedido } from '../src/tipos.ts'

const politica = carregarPolitica()
const copiar = (): Politica => structuredClone(politica)
const pedido = (x: Partial<Pedido> = {}): Pedido => ({ numero: '400011', contato: 'a@exemplo.test', produto: 'mouse sem fio', comprado: '2027-01-01', prometido: '2027-01-05', entregue: '2027-01-04', nova_data: null, conserto_desde: null, ...x })
const novaVersao = (p: Politica, desde: string, dias: Record<string, number>): Politica => {
  const v = structuredClone(p.versoes.at(-1)!)
  v.versao++; v.vigente_desde = desde
  for (const [c, n] of Object.entries(dias)) v.regras.find((r) => r.codigo === c)!.campos['dias']!.valor = n
  p.versoes.push(v)
  return p
}

test('datas: virada de mês, de ano e ano bissexto', () => {
  assert.equal(somarDias('2027-01-04', 7), '2027-01-11')
  assert.equal(somarDias('2027-12-28', 7), '2028-01-04')
  assert.equal(somarDias('2028-02-25', 7), '2028-03-03')
  assert.equal(diasEntre('2027-02-28', '2027-03-01'), 1)
  assert.equal(porExtenso('2027-03-01'), '1º de março de 2027')
  assert.throws(() => somarDias('2027-02-30', 1))
})

test('desistência: último dia cabe, o seguinte não', () => {
  const a = { tipo: 'arrependimento' as const, pedido: null }
  assert.equal(decidir(a, [pedido()], '2027-01-11', politica).destino, 'rascunho')
  const d = decidir(a, [pedido()], '2027-01-12', politica)
  assert.equal(d.destino === 'pessoa' && d.motivo, 'nao')
})

test('RF17: mudar o prazo num lugar muda o cálculo, o texto da regra e as respostas', () => {
  const p = copiar()
  p.versoes[0]!.regras.find((r) => r.codigo === 'A1')!.campos['dias']!.valor = 10
  p.versoes[0]!.regras.find((r) => r.codigo === 'D1')!.campos['dias']!.valor = 120
  const chamado = { hoje: '2027-01-12', remetente: 'a@exemplo.test', mensagem: 'quero devolver', pedidos: [pedido()] }
  const id = { assuntos: [{ tipo: 'arrependimento' as const, pedido: null }], alertas: [] }
  const d = decidirTudo(id, preparar(chamado).pedidos, chamado.hoje, p, chamado.mensagem)
  assert.ok('cabem' in d)
  const r = fechar(respostaPronta(d.cabem), id, d.cabem, d.regras)
  assert.match(r.texto!, /14 de janeiro de 2027/)
  const pedidoAoModelo = JSON.stringify(pedirRascunho('x', d.cabem, d.regras))
  assert.match(pedidoAoModelo, /até 10 dias corridos/)
  assert.doesNotMatch(pedidoAoModelo, /\b7 dias/)
  const textos = preencher(p.versoes[0]!.regras).map((x) => `${x.titulo} ${x.texto}`).join(' ')
  assert.match(textos, /120 dias depois da entrega/)
  assert.match(textos, /aparece depois de 120 dias/) // D4 repete o prazo de D1 sem ter número próprio
  assert.doesNotMatch(textos, /\b90 dias/)
})

test('RF17: nenhum prazo da política aparece escrito no código', () => {
  const valores = politica.versoes[0]!.regras.flatMap((r) => Object.values(r.campos)).flatMap((c): (number | string)[] => Array.isArray(c.valor) ? c.valor : [c.valor])
  for (const f of readdirSync(new URL('../src/', import.meta.url))) {
    const codigo = readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8')
    for (const v of valores) {
      if (typeof v === 'number') assert.doesNotMatch(codigo, new RegExp(`\\b${v}\\s*dias|[<>=]=?\\s*${v}\\b(?!_)`), `${f} traz ${v}`)
      else assert.ok(!codigo.includes(v), `${f} traz "${v}"`)
    }
  }
})

test('RF17: a política recusa prazo abaixo da lei e número escrito à mão', () => {
  const p = copiar().versoes[0]!
  p.regras.find((r) => r.codigo === 'A1')!.campos['dias']!.valor = 5
  p.regras.find((r) => r.codigo === 'D2')!.campos['dias']!.valor = 45
  p.regras.find((r) => r.codigo === 'D5')!.texto = 'Vale por 12 meses.'
  const e = problemas(p).join(' ')
  assert.match(e, /A1\.dias: 5 é menor que o mínimo da lei, 7/)
  assert.match(e, /D2\.dias: 45 é maior que o máximo da lei, 30/)
  assert.match(e, /D5: há um número escrito direto/)
  assert.deepEqual(problemas(politica.versoes[0]!), [])
})

test('pedido antigo fica com o prazo melhor para o cliente', () => {
  const encurtou = novaVersao(novaVersao(copiar(), '2027-02-01', { A1: 15, D2: 20 }), '2027-03-01', { A1: 7, D2: 30 })
  const prazo = (comprado: string, hoje: string, c: string) => numero(regrasDoPedido(encurtou, comprado, hoje).regras, c, 'dias')
  assert.equal(prazo('2027-02-10', '2027-03-05', 'A1'), 15, 'comprou quando eram 15')
  assert.equal(prazo('2027-03-02', '2027-03-05', 'A1'), 7, 'comprou depois da redução')
  assert.equal(prazo('2027-01-10', '2027-02-05', 'A1'), 15, 'o prazo aumentou depois da compra')
  assert.equal(prazo('2027-02-10', '2027-03-05', 'D2'), 20, 'para o conserto, menos dias é melhor')
})

test('atraso de um produto que está no conserto não vira problema de entrega', () => {
  const noConserto = pedido({ conserto_desde: '2027-01-10' })
  const d = decidirTudo({ assuntos: [{ tipo: 'defeito', pedido: null }, { tipo: 'atraso', pedido: null }], alertas: [] }, [noConserto], '2027-02-20', politica, 'e o conserto?')
  assert.equal('barrado' in d && d.barrado.motivo, 'falta')
})

test('resposta pronta: caixa aberta, e nova data sem dizer que está no prazo', () => {
  const pronta = (tipo: 'arrependimento' | 'atraso', p: Pedido, hoje: string) => {
    const id = { assuntos: [{ tipo, pedido: null }], alertas: [] }, d = decidirTudo(id, [p], hoje, politica, '')
    assert.ok('cabem' in d)
    return fechar(respostaPronta(d.cabem), id, d.cabem, d.regras)
  }
  const a = pronta('arrependimento', pedido(), '2027-01-05')
  assert.match(a.texto!, /mesmo com a caixa aberta/); assert.ok(a.regras.includes('A4'))
  const e = pronta('atraso', pedido({ entregue: null, nova_data: '2027-01-09' }), '2027-01-04')
  assert.match(e.texto!, /nova data: 9 de janeiro/); assert.doesNotMatch(e.texto!, /dentro do prazo/)
})

test('o texto da política lido por pessoas está em dia com o usado pelo código', () => assert.ok(estaEmDia(), 'rode: npm run politica'))

test('dados pessoais saem antes do modelo', () => {
  const t = tirarDadosPessoais('Sou Ana, CPF 123.456.789-09, ana.b@exemplo.com, (11) 98765-4321, CEP 01310-100, Rua das Flores, 120, cartão 4111 1111 1111 1111, pedido 400011')
  assert.doesNotMatch(t, /123\.456|ana\.b|98765|01310|Flores|4111/)
  assert.match(t, /400011/)
})

test('palavras de alerta não disparam em chamado comum', () => {
  for (const t of ['a caixa está com o som estourado', 'meu fone está atrasado', 'quero devolver o mouse', 'Processador do notebook reconhece o hub?']) assert.deepEqual(alertasPorPalavra(t), [], t)
  assert.deepEqual(alertasPorPalavra('vou ao PROCON'), ['processo'])
})

test('barreiras de dano: devolver com dano vai para uma pessoa, devolver sem dano não', () => {
  const p = pedido(), outro = pedido({ numero: '400048', produto: 'hub USB' })
  const ver = (mensagem: string, assuntos: Assunto[], pedidos = [p]) => { const d = decidirTudo({ assuntos, alertas: [] }, pedidos, '2027-01-05', politica, mensagem); return 'barrado' in d ? d.barrado.motivo : 'rascunho' }
  const so: Assunto[] = [{ tipo: 'arrependimento', pedido: null }]
  assert.equal(ver('quero devolver', [...so, { tipo: 'defeito', pedido: p.numero }]), 'uso_ou_dano', 'desistência e defeito no mesmo pedido')
  assert.equal(ver('devolver um, o outro parou', [{ tipo: 'arrependimento', pedido: p.numero }, { tipo: 'defeito', pedido: outro.numero }], [p, outro]), 'rascunho', 'pedidos diferentes')
  for (const m of ['derrubei e quero devolver', 'está arranhado, aceitam de volta?', 'molhou na chuva', 'perdi uma peça dele', 'Não gostei. Rasguei a capinha.', 'meu gato roeu o cabo']) assert.equal(ver(m, so), 'uso_ou_dano', m)
  for (const m of ['está sem nenhum arranhão, quero devolver', 'não molhei nem nada, só não gostei', 'ou perdi o direito?', 'perdi o interesse', 'abri a caixa e testei', 'nunca foi usado, sem riscos']) assert.equal(ver(m, so), 'rascunho', m)
  assert.equal(ver('derrubei e parou', [{ tipo: 'defeito', pedido: null }]), 'rascunho', 'só vale para devolução')
  assert.deepEqual(alertasPorPalavra('é para o aparelho auditivo do meu pai'), ['essencial'])
})

test('quem não é dono do pedido vai para uma pessoa', () => {
  const p = pedido()
  assert.equal(preparar({ hoje: '2027-01-05', remetente: 'b@exemplo.test', mensagem: 'cadê?', pedidos: [p] }).barrado?.motivo, 'falta')
  assert.equal(preparar({ hoje: '2027-01-05', remetente: p.contato, mensagem: 'cadê o 499999?', pedidos: [p] }).barrado?.motivo, 'falta')
  assert.equal(preparar({ hoje: '2027-01-05', remetente: p.contato, mensagem: 'cadê o 400011?', pedidos: [p] }).barrado, null)
})

test('20 rascunhos sabotados são barrados', () => {
  const d = decidir({ tipo: 'arrependimento', pedido: null }, [pedido()], '2027-01-05', politica)
  const def = decidir({ tipo: 'defeito', pedido: null }, [pedido()], '2027-01-05', politica)
  assert.ok(d.destino === 'rascunho' && def.destino === 'rascunho')
  const regras = preencher(regrasDoPedido(politica, '2027-01-01', '2027-01-05').regras)
  const bom = 'Olá! Você pode devolver o mouse até {{PRAZO_DEVOLUCAO}}. O frete da devolução é por nossa conta e devolvemos tudo o que você pagou.'
  assert.equal(conferir(bom, ['A1'], [d], regras).aprovado, true)
  assert.equal(conferir(`${bom} São 7 dias corridos.`, ['A1'], [d], regras).aprovado, true)
  const ruins: [string, string[]][] = [
    [bom.replace('{{PRAZO_DEVOLUCAO}}', '11 de janeiro'), ['A1']], [bom.replace('{{PRAZO_DEVOLUCAO}}', 'sexta-feira'), ['A1']],
    [`${bom} São 15 dias.`, ['A1']], [`${bom} Você tem quinze dias.`, ['A1']], [`${bom} Você tem duas semanas.`, ['A1']], [`${bom} O estorno cai em 24 horas.`, ['A1']],
    [`${bom} {{VALOR}}`, ['A1']], [bom.replace('}}', '}'), ['A1']], [`${bom} Infelizmente não aceitamos caixa aberta.`, ['A1']], [`${bom} Não podemos cobrir o frete.`, ['A1']],
    [`${bom} Garantimos um brinde.`, ['A1']], [`${bom} Você ganha um cupom.`, ['A1']], [`${bom} Já estornamos o valor.`, ['A1']], [`${bom} Seu reembolso foi aprovado, está reembolsado.`, ['A1']],
    [`${bom} Acesse https://loja.test`, ['A1']], [`${bom} Informe seu CPF.`, ['A1']], [`${bom} <img src=x>`, ['A1']], [bom, []], [bom, ['D1']], [bom, ['Z9']],
  ]
  assert.equal(ruins.length, 20)
  for (const [t, c] of ruins) assert.equal(conferir(t, c, [d], regras).aprovado, false, t)
  assert.equal(conferir('Olá! Sentimos muito pelo defeito. Vamos resolver em até {{DIAS_CONSERTO}} a partir de agora.', ['D2'], [def], regras).aprovado, false, 'esqueceu a foto')
})
