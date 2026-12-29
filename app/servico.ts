// O caminho de um chamado dentro do sistema: chega, vira rascunho ou vai para uma pessoa, é aprovado e enviado.
import { createHash } from 'node:crypto'
import { tirarDadosPessoais } from '../src/dados-pessoais.ts'
import type { Cabe } from '../src/redigir.ts'
import { danoNaDevolucao } from '../src/alertas.ts'
import { decidirTudo, fechar, paraPessoa, preparar } from '../src/fluxo.ts'
import { ServidorForaDoAr } from '../src/modelo.ts'
import type { Politica, Regra } from '../src/politica.ts'
import { respostaPronta } from '../src/pronto.ts'
import type { Identificacao, Pedido, Resultado } from '../src/tipos.ts'
import { caso, casos, politicaPublicada, registrar, type Banco, type CasoGuardado, type Usuario } from './banco.ts'
import { EnvioIncerto, type Chamados, type Entendimento, type Pedidos } from './conectores.ts'

/** Um motivo que a pessoa na tela precisa ler. */
export class Recusa extends Error {}
export type Pecas = { banco: Banco; chamados: Chamados; pedidos: Pedidos; entendimento: Entendimento; agora: () => Date }

const FUSO = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' })
export const dia = (d: Date | string) => FUSO.format(new Date(d))
export const MAXIMO_RESPOSTA = 5000

export function responder(id: Identificacao, mensagem: string, pedidos: Pedido[], dataDoCaso: string, politica: Politica): Resultado {
  const d = decidirTudo(id, pedidos, dataDoCaso, politica, mensagem)
  return 'barrado' in d ? d.barrado : fechar(respostaPronta(d.cabem), id, d.cabem, d.regras)
}

/**
 * Que dia vale? Desistência e defeito contam do dia em que o cliente escreveu, para a demora da loja não tirar o direito dele.
 * Entrega conta de hoje, porque o que estava no prazo pode ter atrasado. Cada assunto é decidido no seu dia, com as mesmas barreiras.
 */
export function responderNoDiaCerto(id: Identificacao, mensagem: string, pedidos: Pedido[], recebido: string, hoje: string, politica: Politica): Resultado {
  const dano = danoNaDevolucao(id.assuntos, pedidos, mensagem)
  if (dano && !id.alertas.length) return paraPessoa('uso_ou_dano', dano, id.assuntos)
  const partes = id.assuntos.map((a) => decidirTudo({ ...id, assuntos: [a] }, pedidos, a.tipo === 'atraso' ? hoje : recebido, politica, mensagem))
  const cabem: Cabe[] = [], regras: Regra[][] = []
  for (const d of partes) {
    if ('barrado' in d) return { ...d.barrado, assuntos: id.assuntos }
    cabem.push(...d.cabem); regras.push(d.regras)
  }
  if (!regras[0]) return responder(id, mensagem, pedidos, hoje, politica)
  if (regras.some((r) => JSON.stringify(r) !== JSON.stringify(regras[0]))) return paraPessoa('falta', 'Os pedidos seguem prazos de versões diferentes da política.', id.assuntos)
  return fechar(respostaPronta(cabem), id, cabem, regras[0])
}

/** Traz os casos. O mesmo aviso duas vezes não duplica, e mensagem nova do cliente anula o rascunho antigo. */
export async function receber(p: Pecas): Promise<number> {
  let n = 0
  for (const c of await p.chamados.novos()) {
    const mensagem = tirarDadosPessoais(c.mensagem)
    const ja = p.banco.prepare('select id, mensagem, recebido from casos where externo = ?').get(c.externo) as { id: number; mensagem: string; recebido: string } | undefined
    if (ja && (ja.mensagem === mensagem || c.recebido <= ja.recebido)) continue
    const pedidos = JSON.stringify(await p.pedidos.doCliente(c.remetente))
    p.banco.transaction(() => {
      if (ja) p.banco.prepare("update casos set mensagem = ?, recebido = ?, pedidos = ?, revisao = revisao + 1, situacao = 'novo', texto = null, motivo = null, explicacao = null, assuntos = '[]', regras = '[]', tarefas = '[]', erro = null where id = ?").run(mensagem, c.recebido, pedidos, ja.id)
      else p.banco.prepare('insert into casos (externo, remetente, recebido, mensagem, pedidos) values (?, ?, ?, ?, ?)').run(c.externo, c.remetente, c.recebido, mensagem, pedidos)
      const id = ja?.id ?? Number((p.banco.prepare('select id from casos where externo = ?').get(c.externo) as { id: number }).id)
      registrar(p.banco, p.agora(), 'sistema', ja ? 'mensagem nova do cliente' : 'caso recebido', id)
    })()
    n++
  }
  return n
}

/** Prepara os casos novos, um por vez. Se o modelo cair, eles ficam na fila e a equipe segue respondendo à mão. */
export async function prepararFila(p: Pecas): Promise<{ prontos: number; parou: string | null }> {
  const hoje = dia(p.agora())
  // Rascunho sobre entrega vale só no dia em que foi feito.
  for (const c of casos(p.banco)) if (c.situacao === 'rascunho' && velho(c, hoje)) refazer(p, c.id, 'o rascunho era de outro dia')
  let prontos = 0
  for (const c of casos(p.banco).filter((x) => x.situacao === 'novo')) {
    const politica = politicaPublicada(p.banco)
    let r: Resultado, pedidos: Pedido[]
    try { pedidos = await p.pedidos.doCliente(c.remetente) } catch (e) {
      p.banco.prepare('update casos set erro = ? where id = ?').run('O sistema de pedidos não respondeu. O caso continua na fila.', c.id)
      return { prontos, parou: (e as Error).message }
    }
    const chamado = preparar({ hoje, remetente: c.remetente, mensagem: c.mensagem, pedidos })
    if (chamado.barrado) r = chamado.barrado
    else try {
      r = responderNoDiaCerto(await p.entendimento.entender(chamado.mensagem, chamado.pedidos), chamado.mensagem, chamado.pedidos, dia(c.recebido), hoje, politica)
    } catch (e) {
      if (e instanceof ServidorForaDoAr) {
        p.banco.prepare('update casos set erro = ? where id = ?').run('O modelo está fora do ar. O caso continua na fila.', c.id)
        return { prontos, parou: e.message }
      }
      r = paraPessoa('erro_do_modelo', (e as Error).message)
    }
    // O caso pode ter mudado enquanto o modelo pensava: a revisão protege.
    const feito = p.banco.prepare(`update casos set situacao = ?, motivo = ?, explicacao = ?, assuntos = ?, regras = ?, tarefas = ?, texto = ?, pedidos = ?, versao_politica = ?, modelo = ?, preparado = ?, erro = null
      where id = ? and revisao = ? and situacao = 'novo'`).run(r.destino, r.motivo, r.explicacao, JSON.stringify(r.assuntos), JSON.stringify(r.regras), JSON.stringify(r.tarefas), r.texto, JSON.stringify(pedidos),
      Math.max(...politica.versoes.map((v) => v.versao)), p.entendimento.nome, p.agora().toISOString(), c.id, c.revisao)
    if (!feito.changes) continue
    registrar(p.banco, p.agora(), 'sistema', r.destino === 'rascunho' ? 'rascunho pronto' : 'encaminhado para uma pessoa', c.id, r.destino === 'rascunho' ? `regras ${r.regras.join(', ')}` : `${r.motivo}: ${r.explicacao}`)
    if (r.texto) await p.chamados.anotar(c.externo, `Rascunho aguardando aprovação:\n${r.texto}`).catch(() => registrar(p.banco, p.agora(), 'sistema', 'nota não gravada no sistema de chamados', c.id))
    prontos++
  }
  return { prontos, parou: null }
}

const velho = (c: CasoGuardado, hoje: string) => c.assuntos.some((a) => a.tipo === 'atraso') && c.preparado !== null && dia(c.preparado) !== hoje
export function refazer(p: Pecas, id: number, porque: string): void {
  p.banco.prepare("update casos set situacao = 'novo', revisao = revisao + 1, texto = null, motivo = null, explicacao = null, regras = '[]', tarefas = '[]' where id = ? and situacao in ('rascunho', 'pessoa')").run(id)
  registrar(p.banco, p.agora(), 'sistema', 'rascunho refeito', id, porque)
}

/** Prova de que a pessoa aprovou exatamente o que viu. */
export const impressao = (c: Pick<CasoGuardado, 'id' | 'revisao' | 'texto' | 'mensagem'>) => createHash('sha256').update(JSON.stringify([c.id, c.revisao, c.texto, c.mensagem])).digest('hex').slice(0, 24)

const podeResponder = (u: Usuario) => u.papel === 'atendente' || u.papel === 'lider'
export type PedidoDeEnvio = { id: number; impressao: string; texto: string; segundos: number | null }

export async function aprovar(p: Pecas, quem: Usuario | null, a: PedidoDeEnvio): Promise<'enviado' | 'incerto'> {
  if (!quem || !podeResponder(quem)) throw new Recusa('Só atendente ou líder aprova respostas.')
  const texto = a.texto.replaceAll('\r\n', '\n').trim(), c = caso(p.banco, a.id)
  if (!c) throw new Recusa('Este caso não existe.')
  if (c.situacao === 'enviado' || c.situacao === 'incerto') throw new Recusa('Este caso já tem uma resposta.')
  if (impressao(c) !== a.impressao) throw new Recusa('O caso mudou enquanto você lia. Leia de novo antes de aprovar.')
  if (c.situacao === 'rascunho' && velho(c, dia(p.agora()))) throw new Recusa('Este rascunho é de outro dia, e a entrega pode ter mudado. Ele será refeito.')
  if (texto.length < 10 || texto.length > MAXIMO_RESPOSTA) throw new Recusa('A resposta está vazia, curta demais ou longa demais.')
  const editado = texto !== c.texto, situacaoAntes = c.situacao
  let resposta: number
  try {
    resposta = Number(p.banco.prepare("insert into respostas (caso, revisao, texto, editado, aprovado_por, aprovado_em, segundos, situacao) values (?, ?, ?, ?, ?, ?, ?, 'enviando')").run(c.id, c.revisao, texto, editado ? 1 : 0, quem.nome, p.agora().toISOString(), a.segundos).lastInsertRowid)
  } catch (e) {
    if ((e as { code?: string }).code?.startsWith('SQLITE_CONSTRAINT')) throw new Recusa('Outra pessoa acabou de responder este caso.')
    throw e
  }
  const marcar = (situacao: 'enviado' | 'incerto' | 'falhou', doCaso: string, acao: string) => p.banco.transaction(() => {
    p.banco.prepare('update respostas set situacao = ? where id = ?').run(situacao, resposta)
    p.banco.prepare('update casos set situacao = ? where id = ?').run(doCaso, c.id)
    registrar(p.banco, p.agora(), quem.nome, acao, c.id, `revisão ${c.revisao}${editado ? ', com edição' : ''}${a.segundos === null ? '' : `, ${a.segundos} s na tela`}`)
  })()
  try {
    await p.chamados.enviar(c.externo, { texto, por: quem.nome, chave: `${c.externo}/${c.revisao}` })
  } catch (e) {
    if (e instanceof EnvioIncerto) { marcar('incerto', 'incerto', 'envio sem confirmação'); return 'incerto' }
    marcar('falhou', situacaoAntes, 'envio recusado')
    throw new Recusa(`A resposta não foi enviada. ${(e as Error).message}`)
  }
  marcar('enviado', 'enviado', 'resposta aprovada e enviada')
  return 'enviado'
}

export function rejeitar(p: Pecas, quem: Usuario | null, id: number, visto: string, porque: string): void {
  if (!quem || !podeResponder(quem)) throw new Recusa('Só atendente ou líder rejeita rascunhos.')
  const c = caso(p.banco, id)
  if (c?.situacao !== 'rascunho' || impressao(c) !== visto) throw new Recusa('O caso mudou enquanto você lia.')
  if (porque.trim().length < 3) throw new Recusa('Diga em poucas palavras o que estava errado.')
  p.banco.prepare("update casos set situacao = 'pessoa', motivo = 'rejeitado', explicacao = ?, texto = null where id = ?").run(`${quem.nome} rejeitou o rascunho: ${porque.trim().slice(0, 300)}`, id)
  registrar(p.banco, p.agora(), quem.nome, 'rascunho rejeitado', id, porque.trim().slice(0, 300))
}

/** Depois de um envio sem confirmação, uma pessoa olha no sistema de chamados e diz o que aconteceu. */
export function resolverIncerto(p: Pecas, quem: Usuario | null, id: number, chegou: boolean): void {
  if (!quem || !podeResponder(quem)) throw new Recusa('Só atendente ou líder resolve um envio.')
  if (caso(p.banco, id)?.situacao !== 'incerto') throw new Recusa('Este caso não está com envio em dúvida.')
  p.banco.transaction(() => {
    p.banco.prepare("update respostas set situacao = ? where caso = ? and situacao = 'incerto'").run(chegou ? 'enviado' : 'falhou', id)
    if (chegou) p.banco.prepare("update casos set situacao = 'enviado' where id = ?").run(id)
    else p.banco.prepare("update casos set situacao = 'novo', revisao = revisao + 1, texto = null where id = ?").run(id)
    registrar(p.banco, p.agora(), quem.nome, chegou ? 'confirmou que a resposta chegou' : 'confirmou que a resposta não chegou', id)
  })()
}
