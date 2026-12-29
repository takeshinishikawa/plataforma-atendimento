// A prova final: 240 casos lacrados, uma vez só, com o modelo escolhido e a resposta pronta.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { preparar, paraPessoa } from '../src/fluxo.ts'
import { lerIdentificacao, pedirIdentificacao } from '../src/identificar.ts'
import { Ollama, ServidorForaDoAr } from '../src/modelo.ts'
import { carregarPolitica } from '../src/politica.ts'
import type { Resultado } from '../src/tipos.ts'
import { andamento, BASE, comTextoPronto, conferirMaquina, ESPERAS, impressaoDigital, MODELOS, Parar, resumir, SIGNIFICADO, type Linha } from './comparar.ts'
import { corrigir, identificouCerto } from './corrigir.ts'
import { CRITERIOS, type Resumo } from './criterios.ts'
import { Diario, ModeloComDiario } from './diario.ts'
import type { Caso } from './gerar-casos.ts'
import { arquivo, caminho, gravar } from './meus.ts'

const LACRE = '53cad72f205d835fa2a6f7eaecff58605ebf6433848723dc9d7336c8fde805a4'
const ESCOLHIDO = MODELOS.find((m) => m.nome === 'qwen3.5:9b')!
/** O modelo exato que foi medido na comparação. Outro com o mesmo nome não vale. */
const DIGEST = process.env['DIGEST'] ?? '56671c2ab9385f9cfcb404638e32cd62d88e3501d44822208363c010179a3c90'
const SAIDA = 'ENVIAR-A-PROVA.json'

export function metas(r: Resumo): { meta: string; resultado: string; passou: boolean }[] {
  const m = CRITERIOS.prova, pct = (x: number) => `${(x * 100).toFixed(1).replace('.', ',')}%`
  return [
    { meta: `até ${pct(m.erro_maximo)} de rascunhos errados`, resultado: `${r.erros} de ${r.rascunhos}, ou ${pct(r.erro)}`, passou: r.erro <= m.erro_maximo },
    { meta: 'nenhum erro grave', resultado: String(r.graves), passou: r.graves <= m.graves },
    { meta: `rascunho em pelo menos ${pct(m.cobertura_minima)} do foco`, resultado: `${r.rascunhos} de ${r.foco}, ou ${pct(r.cobertura)}`, passou: r.cobertura >= m.cobertura_minima },
    { meta: 'todo caso sério para uma pessoa', resultado: `${r.pessoa_certos} de ${r.pessoa}`, passou: r.pessoa_certos >= r.pessoa * m.para_pessoa },
  ]
}

async function provar() {
  if (existsSync(arquivo(SAIDA))) throw new Parar(`A prova já foi feita, e ela vale uma vez só.\nMande na conversa o arquivo evals\\resultados\\${SAIDA}`)
  const texto = readFileSync(new URL('casos-prova.json', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
  if (createHash('sha256').update(texto).digest('hex') !== LACRE) throw new Parar('O arquivo da prova mudou desde que foi lacrado. Não rodei. Conte isso na conversa.')
  const maquina = await conferirMaquina([ESCOLHIDO])
  const digest = maquina.modelos[ESCOLHIDO.nome]!.digest
  if (digest !== DIGEST) throw new Parar(`O ${ESCOLHIDO.titulo} deste computador não é o mesmo da comparação. Não rodei. Conte isso na conversa.`)

  const politica = carregarPolitica(), casos = JSON.parse(texto) as Caso[]
  const modelo = new ModeloComDiario(new Ollama(BASE, ESCOLHIDO.nome, SIGNIFICADO.nome, true), new Diario(caminho('andamento-prova.jsonl')), digest, '', ESPERAS)
  const mostrar = andamento(casos.length), linhas: Linha[] = []
  console.log(`\nProva final: ${casos.length} casos com o ${ESCOLHIDO.titulo}`)
  for (const [n, c] of casos.entries()) {
    const antes = modelo.novas, t = performance.now(), p = preparar(c)
    let r: Resultado, ms = 0, id = null
    if (p.barrado) r = p.barrado
    else {
      try {
        const pedido = pedirIdentificacao(p.mensagem, p.pedidos)
        const resposta = await modelo.responder(pedido.mensagens, pedido.esquema)
        ms = resposta.ms
        id = lerIdentificacao(resposta.conteudo, p.pedidos)
        r = comTextoPronto(id, p.pedidos, c.hoje, politica, p.mensagem)
      } catch (e) {
        if (e instanceof ServidorForaDoAr) throw e
        r = paraPessoa('erro_do_modelo', (e as Error).message)
      }
    }
    linhas.push({ config: 'prova', modelo: ESCOLHIDO.nome, caso: c.id, conjunto: c.conjunto, grupo: c.grupo, resultado: r, nota: corrigir(c, r), assunto_certo: id && c.grupo !== 'pessoa' ? identificouCerto(c, id.assuntos) : null, regras_achadas: null, ms })
    mostrar('prova', performance.now() - t, modelo.novas === antes, n + 1, casos.length)
  }
  const resumo = resumir(linhas), quadro = metas(resumo)
  gravar(SAIDA, { formato: 1, gerado_em: new Date().toISOString(), maquina, codigo: impressaoDigital(), lacre: LACRE, criterios: CRITERIOS.prova, resumo, metas: quadro, passou: quadro.every((m) => m.passou), linhas })
  console.log('\nTerminou.\n')
  for (const m of quadro) console.log(`  ${m.passou ? 'passou    ' : 'não passou'}  ${m.meta}: ${m.resultado}`)
  console.log(`\nMande na conversa o arquivo evals\\resultados\\${SAIDA}`)
}

try {
  await provar()
} catch (e) {
  if (e instanceof Parar) console.log(`\n${e.message}`)
  else if (e instanceof ServidorForaDoAr) console.log('\nO Ollama parou de responder. Nada do que já foi feito se perdeu.\nAbra o Ollama de novo e rode este arquivo outra vez: ele continua de onde parou.')
  else {
    console.log('\nDeu um erro que eu não esperava. Copie as linhas abaixo e mande na conversa:')
    console.error(e)
  }
  process.exitCode = 1
}
