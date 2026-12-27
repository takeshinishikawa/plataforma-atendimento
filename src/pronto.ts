// Resposta pronta, sem modelo: o concorrente que a IA precisa vencer para merecer redigir.
import type { Cabe } from './redigir.ts'

const TEXTOS: Record<string, string> = {
  A1: 'Sobre a devolução do produto ({produto}): você pode desistir da compra e devolver até {{PRAZO_DEVOLUCAO}}, sem precisar explicar o motivo. O frete da devolução é por nossa conta, e devolvemos tudo o que você pagou, inclusive o frete da compra. Responda a esta mensagem para combinarmos o envio.',
  D1: 'Sentimos muito pelo problema com o produto ({produto}). Ele está dentro do prazo de garantia. Para seguirmos, responda com uma descrição do defeito e uma foto ou vídeo. Depois disso, temos até {{DIAS_CONSERTO}} para resolver.',
  D2: 'O produto ({produto}) está em conserto. A data limite para terminarmos é {{PRAZO_CONSERTO}}.',
  D3: 'O conserto do produto ({produto}) passou do prazo, e pedimos desculpas por isso. Agora a escolha é sua: {{OPCOES_DEFEITO}}. Responda dizendo o que prefere.',
  E1: 'O produto ({produto}) está a caminho e dentro do prazo. A entrega está prometida para {{DATA_PROMETIDA}}.',
  E2: 'A entrega do produto ({produto}) está atrasada, e pedimos desculpas por isso. A escolha é sua: {{OPCOES_ATRASO}}. Responda dizendo o que prefere.',
  E3: 'O rastreio registrou a entrega do produto ({produto}) em {{DATA_REGISTRADA}}, mas entendemos que ele não chegou até você. Vamos apurar com a transportadora e dar um retorno.',
}

export function respostaPronta(decisoes: Cabe[]): { texto: string; regras: string[] } {
  const partes = decisoes.map((d, i) => {
    let t = TEXTOS[d.regras[0]!]
    if (!t) throw new Error(`Falta texto pronto para a regra ${d.regras[0]}.`)
    if (d.regras.includes('E4')) t += ' O rastreio informou uma nova data: {{NOVA_DATA}}.'
    t = t.replace('{produto}', d.pedido.produto)
    return decisoes.length > 1 ? t.replace(/\{\{(\w+)\}\}/g, (_, n: string) => `{{${n}_${i + 1}}}`) : t
  })
  return { texto: `Olá! ${partes.join('\n\n')}`, regras: [...new Set(decisoes.flatMap((d) => d.regras))] }
}
