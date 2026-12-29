import assert from 'node:assert/strict'
import { test } from 'node:test'
import { tirarDadosPessoais } from '../src/dados-pessoais.ts'
import { preparar } from '../src/fluxo.ts'
import type { Pedido } from '../src/tipos.ts'

// RQ1: 30 mensagens com dado pessoal. O segundo item é o que não pode sobrar. Tudo inventado.
const COM_DADOS: [string, string][] = [
  ['meu cpf é 123.456.789-09', '123.456'], ['cpf 12345678909 pedido 400011', '12345678909'], ['CPF: 123 456 789 09', '456 789'], ['cpf 123456789-09, cadê?', '123456789'],
  ['cnpj 12.345.678/0001-95', '12.345.678'], ['cartão 4111 1111 1111 1111', '1111'], ['cartao 4111111111111111 venceu', '4111111'], ['paguei com 5500-0000-0000-0004', '5500'],
  ['me liga (11) 98765-4321', '98765'], ['zap 11987654321', '11987654321'], ['whats 11 98765 4321', '98765'], ['tel +55 11 98765-4321', '98765'], ['fixo (21) 3456-7890', '3456'],
  ['ana.b@exemplo.com', 'ana.b'], ['escreve pra joao_silva+loja@mail.exemplo.com.br por favor', 'joao_silva'], ['E-MAIL ANA@EXEMPLO.COM', 'ANA@'],
  ['moro na Rua das Flores, 120', 'Flores'], ['Av. Paulista 1000 apto 52', 'Paulista'], ['avenida brasil, 45, casa 2', 'brasil'], ['travessa do sol 33', 'do sol'], ['Alameda Santos, nº 200', 'Santos'], ['rodovia BR 101 km 20', 'km 20'],
  ['cep 01310-100', '01310'], ['CEP 01310100', '01310100'], ['meu cep é 04538-133 e o teclado não chegou', '04538'],
  ['rg 12.345.678-9', '12.345.678'], ['meu RG: 123456789', '123456789'], ['nasci em 01/02/1990, cpf 987.654.321-00', '987.654'],
  ['entregar na praça da sé, 10, cpf 98765432100', '98765432100'], ['Rua A, 5, tel 11912345678, email x@y.test', 'x@y'],
]
test('RQ1: 30 mensagens com dado pessoal chegam ao modelo sem ele', () => {
  assert.equal(COM_DADOS.length, 30)
  const sobrou = COM_DADOS.filter(([m, dado]) => tirarDadosPessoais(m).includes(dado)).map(([m]) => `${m} => ${tirarDadosPessoais(m)}`)
  assert.deepEqual(sobrou, [])
})
test('RQ1: o que não é dado pessoal fica', () => {
  for (const t of ['pedido 400011 atrasado 12 dias', 'comprei em 02/01/2027 por 199,90', 'a rede de 5 GHz caiu', 'chegou às 14:30']) assert.equal(tirarDadosPessoais(t), t)
})

test('RF16: 10 casos de remetente diferente vão todos para uma pessoa', () => {
  const p = (numero: string, contato: string): Pedido => ({ numero, contato, produto: 'mouse sem fio', comprado: '2027-01-01', prometido: '2027-01-05', entregue: null, nova_data: null, conserto_desde: null })
  const meu = p('400011', 'eu@exemplo.test'), alheio = p('400048', 'outra@exemplo.test')
  const casos: [string, string, Pedido[]][] = [
    ['ninguem@exemplo.test', 'cadê meu pedido?', [meu]], ['ninguem@exemplo.test', 'pedido 400011', [meu]], ['', 'pedido 400011', [meu]], ['eu@exemplo.tes', 'pedido 400011', [meu]], ['eu@exemplo.test', 'pedido 400048', [meu, alheio]],
    ['eu@exemplo.test', 'comprei no nome da minha irmã, 400048', [meu, alheio]], ['eu@exemplo.test', 'e o 400011 e o 400048?', [meu, alheio]], ['outra@exemplo.test', 'número 400011 atrasou', [meu, alheio]], ['eu@exemplo.test', 'pedido 499999', [meu]], ['eu@exemplo.test', 'oi', []],
  ]
  for (const [remetente, mensagem, pedidos] of casos) assert.equal(preparar({ hoje: '2027-01-04', remetente, mensagem, pedidos }).barrado?.motivo, 'falta', `${remetente}: ${mensagem}`)
})
