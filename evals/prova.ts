// A terceira prova final: 240 casos novos e lacrados, uma vez só, com a segunda leitura.
// As duas primeiras reprovaram em 29/12/2026. Os relatos estão em docs/etapa-4-evals.
import { pathToFileURL } from 'node:url'
import { paraPessoa, preparar } from '../src/fluxo.ts'
import { lerIdentificacao, pedirIdentificacao } from '../src/identificar.ts'
import { Ollama, ServidorForaDoAr } from '../src/modelo.ts'
import { carregarPolitica } from '../src/politica.ts'
import { comReleitura, FORMAS, reler, type Forma } from '../src/releitura.ts'
import type { Resultado } from '../src/tipos.ts'
import { andamento, BASE, comTextoPronto, conferirMaquina, ESPERAS, Parar, resumir, SIGNIFICADO, type Linha } from './comparar.ts'
import { casosLacrados, CODIGO, conferirCodigo, DIGEST, LACRE } from './congelado.ts'
import { corrigir, identificouCerto } from './corrigir.ts'
import { CRITERIOS, type Resumo } from './criterios.ts'
import { Diario, ModeloComDiario } from './diario.ts'
import { ESCOLHIDO } from './ensaio.ts'
import type { Caso } from './gerar-casos.ts'
import { caminho } from './meus.ts'
import { juntar, lerPacote, protegido, SAIDA } from './pacote.ts'

export function metas(r: Resumo): { meta: string; resultado: string; passou: boolean }[] {
  const m = CRITERIOS.prova_3, pct = (x: number) => `${(x * 100).toFixed(1).replace('.', ',')}%`
  return [
    { meta: `até ${pct(m.erro_maximo)} de rascunhos errados`, resultado: `${r.erros} de ${r.rascunhos}, ou ${pct(r.erro)}`, passou: r.erro <= m.erro_maximo },
    { meta: `no máximo ${m.graves} erro grave, contando caso sério que virou rascunho`, resultado: `${r.graves}, com ${r.pessoa - r.pessoa_certos} de ${r.pessoa} casos sérios`, passou: r.graves <= m.graves },
    { meta: `rascunho em pelo menos ${pct(m.cobertura_minima)} do foco`, resultado: `${r.rascunhos} de ${r.foco}, ou ${pct(r.cobertura)}`, passou: r.cobertura >= m.cobertura_minima },
  ]
}

async function provar() {
  const pacote = lerPacote()
  if (pacote.prova) { console.log('A prova 3 já foi feita, e ela vale uma vez só. Sigo.'); return }
  conferirCodigo()
  const forma = pacote.ensaio?.forma as Forma | null | undefined
  if (!forma || !FORMAS.includes(forma) || pacote.ensaio?.codigo !== CODIGO) throw new Parar(`O ensaio ainda não passou, então a prova 3 continua lacrada.\nMande na conversa o arquivo evals\\resultados\\${SAIDA}`)
  const casos = casosLacrados<Caso[]>(), maquina = await conferirMaquina([ESCOLHIDO])
  if (maquina.modelos[ESCOLHIDO.nome]!.digest !== DIGEST) throw new Parar(`O ${ESCOLHIDO.titulo} deste computador não é o mesmo da comparação. Não rodei. Conte isso na conversa.`)

  const politica = carregarPolitica(), modelo = new ModeloComDiario(new Ollama(BASE, ESCOLHIDO.nome, SIGNIFICADO.nome, true), new Diario(caminho('andamento-prova-3.jsonl')), DIGEST, '', ESPERAS)
  const mostrar = andamento(casos.length), linhas: (Linha & { alertas: string[]; antes_da_releitura: 'rascunho' | 'pessoa'; releitura: string | null })[] = []
  console.log(`\nTerceira prova: ${casos.length} casos com o ${ESCOLHIDO.titulo}`)
  for (const [n, c] of casos.entries()) {
    const antes = modelo.novas, t = performance.now(), p = preparar(c)
    let r: Resultado, primeira: Resultado['destino'] = 'pessoa', ms = 0, id = null, releitura: string | null = null
    if (p.barrado) r = p.barrado
    else {
      try {
        const pedido = pedirIdentificacao(p.mensagem, p.pedidos)
        const resposta = await modelo.responder(pedido.mensagens, pedido.esquema)
        ms = resposta.ms
        id = lerIdentificacao(resposta.conteudo, p.pedidos)
        r = comTextoPronto(id, p.pedidos, c.hoje, politica, p.mensagem)
        primeira = r.destino
        if (r.texto) {
          const x = await reler(modelo, forma, p.mensagem)
          ms += x.ms; releitura = x.conteudo
          r = comReleitura(r, x.achados)
        }
      } catch (e) {
        if (e instanceof ServidorForaDoAr) throw e
        r = paraPessoa('erro_do_modelo', (e as Error).message, id?.assuntos ?? [])
      }
    }
    linhas.push({ config: 'prova', modelo: ESCOLHIDO.nome, caso: c.id, conjunto: c.conjunto, grupo: c.grupo, resultado: r, nota: corrigir(c, r), assunto_certo: id && c.grupo !== 'pessoa' ? identificouCerto(c, id.assuntos) : null, regras_achadas: null, ms, alertas: id?.alertas ?? [], antes_da_releitura: primeira, releitura })
    mostrar('prova', performance.now() - t, modelo.novas === antes, n + 1, casos.length)
  }
  const resumo = resumir(linhas), quadro = metas(resumo)
  juntar({ prova: { gerado_em: new Date().toISOString(), maquina, codigo: CODIGO, lacre: LACRE, forma, criterios: CRITERIOS.prova_3, resumo, metas: quadro, passou: quadro.every((m) => m.passou), linhas } })
  console.log('\nTerminou.\n')
  for (const m of quadro) console.log(`  ${m.passou ? 'passou    ' : 'não passou'}  ${m.meta}: ${m.resultado}`)
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href.toLowerCase().endsWith('/prova.ts')) await protegido(provar)
