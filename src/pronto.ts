// Resposta pronta, sem modelo: o concorrente que a IA precisa vencer para merecer redigir.
import type { Cabe } from './redigir.ts'

// Aprovar estes textos é aprovar o que o cliente vai ler. Eles estão no documento da etapa 4.
export const TEXTOS: Record<string, string> = {
  A1: 'Sobre a devolução do produto ({produto}): você pode desistir da compra e devolver até {{PRAZO_DEVOLUCAO}}, mesmo com a caixa aberta e sem precisar explicar o motivo. O frete da devolução é por nossa conta, e devolvemos tudo o que você pagou, inclusive o frete da compra. Responda a esta mensagem para combinarmos o envio.',
  D1: 'Sentimos muito pelo problema com o produto ({produto}). Ele está dentro do prazo de garantia. Para seguirmos, responda com uma foto ou vídeo do defeito e, se puder, mais detalhes do que acontece. Depois disso, temos até {{DIAS_CONSERTO}} para resolver.',
  D2: 'O produto ({produto}) está em conserto. A data limite para terminarmos é {{PRAZO_CONSERTO}}.',
  D3: 'O conserto do produto ({produto}) passou do prazo, e pedimos desculpas por isso. Agora a escolha é sua: {{OPCOES_DEFEITO}}. Responda dizendo o que prefere.',
  E1: 'O produto ({produto}) está a caminho e dentro do prazo. A entrega está prometida para {{DATA_PROMETIDA}}.',
  E2: 'A entrega do produto ({produto}) está atrasada, e pedimos desculpas por isso. A escolha é sua: {{OPCOES_ATRASO}}. Responda dizendo o que prefere.',
  E3: 'O rastreio registrou a entrega do produto ({produto}) em {{DATA_REGISTRADA}}, mas entendemos que ele não chegou até você. Vamos apurar com a transportadora e dar um retorno.',
}

const COM_NOVA_DATA: Record<string, string> = {
  E1: 'O produto ({produto}) está a caminho. A entrega foi prometida para {{DATA_PROMETIDA}}, e o rastreio informou uma nova data: {{NOVA_DATA}}.',
  E2: `${TEXTOS['E2']} O rastreio informou uma nova data: {{NOVA_DATA}}.`,
}
/** Regras que o texto usa além das que a decisão já trouxe. */
const TAMBEM: Record<string, string[]> = { A1: ['A4'] }

export function respostaPronta(decisoes: Cabe[]): { texto: string; regras: string[] } {
  const partes = decisoes.map((d, i) => {
    let t = (d.regras.includes('E4') ? COM_NOVA_DATA : TEXTOS)[d.regras[0]!]
    if (!t) throw new Error(`Falta texto pronto para a regra ${d.regras[0]}.`)
    t = t.replace('{produto}', d.pedido.produto)
    return decisoes.length > 1 ? t.replace(/\{\{(\w+)\}\}/g, (_, n: string) => `{{${n}_${i + 1}}}`) : t
  })
  return { texto: `Olá! ${partes.join('\n\n')}`, regras: [...new Set(decisoes.flatMap((d) => [...d.regras, ...(TAMBEM[d.regras[0]!] ?? [])]))] }
}
