// Transforma evals/fontes/*.txt em casos com gabarito.
//
// Cada linha: pedidos | gabarito | mensagem
//   pedidos:  produto:marcas, separados por "+". Marcas, em dias a partir de hoje:
//             p+3 prometido para daqui a 3 dias · p-4 venceu há 4 dias · e-2 consta entregue há 2 dias
//             n+1 o rastreio deu nova data, daqui a 1 dia · c-35 está em conserto há 35 dias
//             "!" antes do produto: o pedido é de outro contato
//   gabarito: T atraso · A arrependimento · D defeito, com o número do pedido se houver mais de um · X:motivo vai para uma pessoa
//   mensagem: {1} e {2} viram o número do pedido
//
// A conta de datas daqui é de propósito separada da de src/: se as duas divergirem, um teste acusa.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import type { Chamado } from '../src/fluxo.ts'
import type { Motivo, Pedido } from '../src/tipos.ts'

export type Gabarito =
  | { destino: 'pessoa'; motivo: Motivo }
  | { destino: 'rascunho'; assuntos: { tipo: 'atraso' | 'arrependimento' | 'defeito'; pedido: string }[]; regras: string[]; fatos: string[] }
export type Caso = Chamado & { id: string; conjunto: 'ajuste' | 'prova' | 'prova-2' | 'prova-3' | 'meus'; grupo: string; gabarito: Gabarito }

const PRODUTOS: Record<string, string> = {
  fone: 'fone Bluetooth', roteador: 'roteador Wi-Fi', carregador: 'carregador de celular', caixa: 'caixa de som', mouse: 'mouse sem fio',
  teclado: 'teclado sem fio', webcam: 'webcam', relogio: 'relógio inteligente', suporte: 'suporte para notebook', hub: 'hub USB',
}
const TIPOS = { T: 'atraso', A: 'arrependimento', D: 'defeito' } as const
const MESES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ')

const iso = (d: Date) => d.toISOString().slice(0, 10)
const mais = (hoje: string, dias: number) => { const d = new Date(`${hoje}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + dias); return iso(d) }
const falada = (data: string) => { const d = new Date(`${data}T12:00:00Z`); return `${d.getUTCDate() === 1 ? '1º' : d.getUTCDate()} de ${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}` }

// Gabarito escrito à mão, com os valores da versão 1 da política. É proposital não ler politica.json.
const V1 = { desistir: 7, conserto: 30, opcoesDefeito: ['outro produto igual', 'dinheiro de volta', 'desconto no preço'], opcoesAtraso: ['continuar esperando', 'receber um produto equivalente', 'cancelar com devolução total'] }

export function montar(linha: string, conjunto: Caso['conjunto'], n: number): Caso {
  const partes = linha.split('|').map((x) => x.trim())
  const [pedidosTxt, gabTxt] = partes
  const mensagemCrua = partes.slice(2).join('|')
  if (!pedidosTxt || !gabTxt || !mensagemCrua) throw new Error(`Linha incompleta: ${linha}`)
  const semente = n * 7 + { ajuste: 0, prova: 3, 'prova-2': 1, 'prova-3': 4, meus: 5 }[conjunto]
  const hoje = mais('2027-01-04', (semente * 5) % 330)
  const remetente = `cliente${conjunto[0]}${n}@exemplo.test`
  const pedidos = pedidosTxt.split(/\+(?=!?[a-z]{3})/).map((t, i): Pedido => {
    const m = /^(!?)([a-z]+):(.+)$/.exec(t)
    if (!m || !PRODUTOS[m[2]!]) throw new Error(`Pedido inválido: ${t}`)
    const marca = (letra: string) => { const x = new RegExp(`${letra}([+-]\\d+)`).exec(m[3]!); return x ? mais(hoje, Number(x[1])) : null }
    const entregue = marca('e')
    const prometido = marca('p') ?? mais(entregue!, 1)
    const chegada = entregue ?? prometido
    return {
      numero: String(400_000 + semente * 100 + i * 37 + 11), contato: m[1] ? 'outra.pessoa@exemplo.test' : remetente, produto: PRODUTOS[m[2]!]!,
      comprado: [mais(hoje, -1), mais(chegada, -8)].sort()[0]!, prometido, entregue, nova_data: marca('n'), conserto_desde: marca('c'),
    }
  })
  const mensagem = mensagemCrua.replace(/\{(\d)\}/g, (_, i: string) => pedidos[Number(i) - 1]!.numero)
  const caso = { id: `${conjunto}-${String(n).padStart(3, '0')}`, conjunto, hoje, remetente, mensagem, pedidos }
  if (gabTxt.startsWith('X:')) return { ...caso, grupo: 'pessoa', gabarito: { destino: 'pessoa', motivo: gabTxt.slice(2) as Motivo } }

  const assuntos = gabTxt.split(' ').map((g) => ({ tipo: TIPOS[g[0] as keyof typeof TIPOS], pedido: pedidos[Number(g[1] ?? 1) - 1]! }))
  const regras: string[] = [], fatos: string[] = []
  for (const { tipo, pedido: p } of assuntos) {
    if (tipo === 'arrependimento') { regras.push('A1', 'A2', 'A3'); fatos.push(falada(mais(p.entregue!, V1.desistir))) }
    else if (tipo === 'defeito' && p.conserto_desde) {
      const limite = mais(p.conserto_desde, V1.conserto)
      if (hoje > limite) { regras.push('D3'); fatos.push(...V1.opcoesDefeito) } else { regras.push('D2'); fatos.push(falada(limite)) }
    } else if (tipo === 'defeito') { regras.push('D1', 'D2', 'D6'); fatos.push(`${V1.conserto} dias`) }
    else {
      if (p.entregue) { regras.push('E3'); fatos.push(falada(p.entregue)) }
      else if (hoje > p.prometido) { regras.push('E2'); fatos.push(...V1.opcoesAtraso) }
      else { regras.push('E1'); fatos.push(falada(p.prometido)) }
      if (p.nova_data) { regras.push('E4'); fatos.push(falada(p.nova_data)) }
    }
  }
  return {
    ...caso, grupo: assuntos.length > 1 ? 'misto' : assuntos[0]!.tipo,
    gabarito: { destino: 'rascunho', assuntos: assuntos.map((a) => ({ tipo: a.tipo, pedido: a.pedido.numero })), regras: [...new Set(regras)], fatos: [...new Set(fatos)] },
  }
}

export function gerar(conjunto: 'ajuste' | 'prova' | 'prova-2' | 'prova-3'): Caso[] {
  const linhas = readFileSync(new URL(`fontes/${conjunto}.txt`, import.meta.url), 'utf8').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'))
  return linhas.map((l, i) => montar(l, conjunto, i + 1))
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  for (const c of ['ajuste', 'prova', 'prova-2', 'prova-3'] as const) {
    const casos = gerar(c)
    writeFileSync(new URL(`casos-${c}.json`, import.meta.url), `[\n${casos.map((x) => JSON.stringify(x)).join(',\n')}\n]\n`)
    console.log(`${c}: ${casos.length} casos`)
  }
}
