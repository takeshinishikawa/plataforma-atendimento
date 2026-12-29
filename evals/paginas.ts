// Páginas locais: escrever as 10 mensagens, conferir as 20 respostas da etapa 4 e as 20 da etapa 5. Só aceita conexão deste computador.
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { itens5, leitura, SAIDA_5, salvarLeitura } from './conferencia-5.ts'
import { arquivo, arquivoMeus, gravar, gravarEm, juntarVotos, lerJson, lerMeus, SITUACOES, votosDe, type Item, type Voto } from './meus.ts'

const modo = process.argv[2]
if (modo !== 'escrever' && modo !== 'conferir' && modo !== 'conferir-5') { console.log('Use: escrever, conferir ou conferir-5'); process.exit(1) }

if (modo === 'conferir' && (!existsSync(arquivo('conferir.json')) || !existsSync(arquivo('ENVIAR-ESTE-ARQUIVO.json')))) {
  console.log('\nAinda não há respostas para conferir. Rode antes o arquivo "2-medir.cmd" até o fim.')
  process.exit(1)
}
const itens = modo === 'conferir' ? lerJson<Item[]>('conferir.json') : modo === 'conferir-5' ? itens5() : []
if (modo === 'conferir-5' && !itens.length) { console.log('\nNão há respostas da etapa 5 para ler. Se a medição terminou, mande assim mesmo o arquivo ' + SAIDA_5 + '.'); process.exit(0) }
if (modo === 'conferir' && !itens.length) { console.log('\nNenhum modelo escreveu respostas para conferir. Mande assim mesmo o arquivo ENVIAR-ESTE-ARQUIVO.json.'); process.exit(1) }

function dados() {
  if (modo === 'escrever') return { modo, itens: SITUACOES.map(({ titulo, contexto, jeito }) => ({ titulo, contexto, jeito })), salvos: lerMeus() }
  if (modo === 'conferir-5') {
    const l = leitura(itens)
    return { modo, itens: itens.map(({ id, mensagem, texto, deveria }) => ({ id, mensagem, texto, deveria })), salvos: l.votos, feito_por_mim: l.feito_por_mim }
  }
  return { modo, itens: itens.map(({ id, mensagem, texto, deveria }) => ({ id, mensagem, texto, deveria })), salvos: votosDe(itens) }
}

function salvar(corpo: unknown): void {
  if (modo === 'conferir-5') return salvarLeitura(itens, corpo)
  if (!Array.isArray(corpo)) throw new Error('Formato inesperado.')
  if (modo === 'escrever') return gravarEm(arquivoMeus(), JSON.stringify(SITUACOES.map((_, i) => String(corpo[i] ?? '').slice(0, 2000)), null, 2))
  const opcao = (x: unknown) => x === 'sim' || x === 'nao' ? x : null
  gravar('votos.json', Object.fromEntries(itens.map((it, i) => {
    const v = (corpo[i] ?? {}) as Partial<Voto>
    return [it.id, { certo: opcao(v.certo), responde: opcao(v.responde), porque: String(v.porque ?? '').slice(0, 500), texto: it.texto }]
  })))
  juntarVotos()
}

const PAGINA = readFileSync(new URL('pagina.html', import.meta.url), 'utf8')

async function atender(req: IncomingMessage, res: ServerResponse, porta: number) {
  const enviar = (codigo: number, tipo: string, texto: string) => {
    res.writeHead(codigo, { 'content-type': `${tipo}; charset=utf-8`, 'cache-control': 'no-store', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'" })
    res.end(texto)
  }
  // Outro site aberto no navegador não pode ler nem gravar aqui.
  const casa = [`127.0.0.1:${porta}`, `localhost:${porta}`]
  if (!casa.includes(req.headers.host ?? '') || (req.headers.origin && !casa.includes(req.headers.origin.replace(/^http:\/\//, '')))) return enviar(403, 'text/plain', 'Acesso recusado.')
  if (req.method === 'GET' && req.url === '/') return enviar(200, 'text/html', PAGINA)
  if (req.method === 'GET' && req.url === '/dados') return enviar(200, 'application/json', JSON.stringify(dados()))
  if (req.method === 'POST' && req.url === '/salvar' && req.headers['content-type']?.startsWith('application/json')) {
    let corpo = ''
    for await (const pedaco of req) { corpo += pedaco; if (corpo.length > 200_000) return enviar(413, 'text/plain', 'Grande demais.') }
    try { salvar(JSON.parse(corpo)); return enviar(200, 'application/json', '{"ok":true}') } catch (e) { return enviar(400, 'text/plain', (e as Error).message) }
  }
  enviar(404, 'text/plain', 'Não encontrado.')
}

function abrir(porta: number, tentativas = 10): void {
  const s = createServer((q, r) => { atender(q, r, porta).catch((e: unknown) => { console.error(e); r.destroy() }) })
  s.once('error', (e: NodeJS.ErrnoException) => {
    if (e.code === 'EADDRINUSE' && tentativas > 0) return abrir(porta + 1, tentativas - 1)
    console.error(e); process.exit(1)
  })
  s.listen(porta, '127.0.0.1', () => {
    const endereco = `http://127.0.0.1:${porta}/`
    console.log(`\nPágina aberta em ${endereco}\nTudo é salvo sozinho. Quando terminar, feche esta janela.`)
    if (process.env['SEM_NAVEGADOR']) return
    const [programa, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', endereco]] as const : process.platform === 'darwin' ? ['open', [endereco]] as const : ['xdg-open', [endereco]] as const
    spawn(programa, [...args], { stdio: 'ignore', detached: true }).on('error', () => console.log('Copie o endereço acima no navegador.')).unref()
  })
}
abrir(Number(process.env['PORTA'] ?? 4173))
