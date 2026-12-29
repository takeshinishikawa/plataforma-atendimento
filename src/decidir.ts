// Prazo e direito são decididos aqui, em código. O modelo nunca faz esta conta.
import { diasEntre, porExtenso, somarDias } from './datas.ts'
import { emTexto, numero, opcoes, regrasDoPedido, type Politica, type Regra } from './politica.ts'
import type { Assunto, Decisao, Marcador, Motivo, Pedido } from './tipos.ts'

const paraPessoa = (motivo: Motivo, explicacao: string): Decisao => ({ destino: 'pessoa', motivo, explicacao })

export function decidir(assunto: Assunto, pedidos: Pedido[], hoje: string, politica: Politica): Decisao {
  if (assunto.tipo !== 'atraso' && assunto.tipo !== 'arrependimento' && assunto.tipo !== 'defeito') {
    return paraPessoa('falta', `Não há regra na política para "${assunto.tipo}".`)
  }
  const pedido = assunto.pedido ? pedidos.find((p) => p.numero === assunto.pedido) : pedidos.length === 1 ? pedidos[0] : undefined
  if (!pedido) return paraPessoa('falta', pedidos.length ? 'Não dá para saber de qual pedido o cliente fala.' : 'Nenhum pedido com o contato de quem escreveu.')

  const { regras } = regrasDoPedido(politica, pedido.comprado, hoje)
  const base = { destino: 'rascunho' as const, pedido, precisaPedir: [], tarefas: [] }

  if (assunto.tipo === 'atraso' && pedido.conserto_desde) return paraPessoa('falta', 'O produto está em conserto, então a reclamação de atraso não é da entrega.')
  if (assunto.tipo === 'atraso') return { ...base, tipo: 'atraso', ...atraso(pedido, hoje, regras) }

  if (!pedido.entregue) return paraPessoa('falta', 'O pedido ainda não foi entregue, e a política não trata desse caso.')
  const dias = diasEntre(pedido.entregue, hoje)

  if (assunto.tipo === 'arrependimento') {
    const limite = somarDias(pedido.entregue, numero(regras, 'A1', 'dias'))
    if (hoje > limite) return paraPessoa('nao', `O prazo de desistência terminou em ${porExtenso(limite)}.`)
    return {
      ...base, tipo: 'arrependimento', regras: ['A1', 'A2', 'A3'],
      situacao: `O cliente pode devolver o produto (${pedido.produto}). A loja paga o frete da devolução e devolve tudo o que foi pago, inclusive o frete da compra.`,
      marcadores: [{ nome: 'PRAZO_DEVOLUCAO', valor: porExtenso(limite), descricao: 'último dia para devolver' }],
    }
  }

  const prazoConserto = numero(regras, 'D2', 'dias')
  if (pedido.conserto_desde) {
    const limite = somarDias(pedido.conserto_desde, prazoConserto)
    if (hoje > limite) {
      return {
        ...base, tipo: 'defeito', regras: ['D3'],
        situacao: `O conserto do produto (${pedido.produto}) passou do prazo. O cliente escolhe uma das opções. A loja não escolhe por ele.`,
        marcadores: [{ nome: 'OPCOES_DEFEITO', valor: emTexto(opcoes(regras, 'D3')), descricao: 'todas as opções do cliente' }],
      }
    }
    return {
      ...base, tipo: 'defeito', regras: ['D2'],
      situacao: `O produto (${pedido.produto}) está em conserto, dentro do prazo.`,
      marcadores: [{ nome: 'PRAZO_CONSERTO', valor: porExtenso(limite), descricao: 'data limite para a loja terminar o conserto' }],
    }
  }
  if (dias > numero(regras, 'D1', 'dias')) return paraPessoa('oculto_ou_essencial', 'O defeito apareceu depois do prazo de reclamação. Pode ser defeito oculto.')
  return {
    ...base, tipo: 'defeito', regras: ['D1', 'D2', 'D6'],
    situacao: `O defeito do produto (${pedido.produto}) está dentro do prazo para reclamar. É preciso pedir uma foto ou um vídeo do problema.`,
    marcadores: [{ nome: 'DIAS_CONSERTO', valor: `${prazoConserto} dias`, descricao: 'prazo máximo da loja para resolver' }],
    precisaPedir: [{ nome: 'foto ou vídeo', padrao: /foto|v[ií]deo|imagem|imagens/i }],
  }
}

function atraso(pedido: Pedido, hoje: string, regras: Regra[]) {
  const novaData: Marcador[] = pedido.nova_data ? [{ nome: 'NOVA_DATA', valor: porExtenso(pedido.nova_data), descricao: 'nova data informada pelo rastreio' }] : []
  const e4 = pedido.nova_data ? ['E4'] : []
  if (pedido.entregue) {
    return {
      regras: ['E3'], tarefas: ['Abrir apuração com a transportadora antes de aprovar.'],
      situacao: `O rastreio diz que o produto (${pedido.produto}) foi entregue, mas o cliente não recebeu. A loja vai apurar com a transportadora e dar retorno.`,
      marcadores: [{ nome: 'DATA_REGISTRADA', valor: porExtenso(pedido.entregue), descricao: 'data em que o rastreio marcou a entrega' }],
    }
  }
  if (hoje <= pedido.prometido) {
    return {
      regras: ['E1', ...e4], tarefas: [],
      situacao: `O produto (${pedido.produto}) está a caminho, dentro do prazo prometido.${pedido.nova_data ? ' O rastreio informou uma nova data.' : ''}`,
      marcadores: [{ nome: 'DATA_PROMETIDA', valor: porExtenso(pedido.prometido), descricao: 'data de entrega prometida na compra' }, ...novaData],
    }
  }
  return {
    regras: ['E2', ...e4], tarefas: [],
    situacao: `A entrega do produto (${pedido.produto}) está atrasada. O cliente escolhe uma das opções.${pedido.nova_data ? ' O rastreio informou uma nova data.' : ' Não há nova data.'}`,
    marcadores: [{ nome: 'OPCOES_ATRASO', valor: emTexto(opcoes(regras, 'E2')), descricao: 'todas as opções do cliente' }, ...novaData],
  }
}
