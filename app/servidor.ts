// O programa que abre as telas. Roda só neste computador e não usa conta nem serviço de fora.
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { serve } from '@hono/node-server'
import { Hono, type Context } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { getCookie, setCookie } from 'hono/cookie'
import { html } from 'hono/html'
import { z } from 'zod'
import { Ollama } from '../src/modelo.ts'
import { carregarPolitica } from '../src/politica.ts'
import { abrirBanco, caso, casos, politicaPublicada, registrar, USUARIOS } from './banco.ts'
import { ChamadosSimulado, demonstracao, EntendimentoGravado, EntendimentoModelo, exemplos, PedidosSimulado, type Exemplo } from './conectores.ts'
import { abrirRascunho, impedimentos, descartar, diferencas, efeito, emEdicao, publicadas, publicar, salvarRascunho } from './politicas.ts'
import { aprovar, dia, prepararFila, receber, Recusa, rejeitar, resolverIncerto, type Pecas } from './servico.ts'
import { ESTILO, lista, mudanca, pagina, painel, politicaPublicadaTela, umCaso, type Contexto, type Registro } from './telas.ts'

const LIMITES = JSON.parse(readFileSync(new URL('../config/limites.json', import.meta.url), 'utf8')) as { resposta: { prazo_dias: number; alerta_no_dia: number }; tela: { aprovacao_rapida_segundos: number } }
const VOLTAR = html`<p><a href="/">Voltar para os casos</a></p>`
const Id = z.coerce.number().int().positive()
const Visto = z.string().regex(/^[0-9a-f]{24}$/)

export function criarApp(p: Pecas, todos: Exemplo[]) {
  const app = new Hono()
  let andando: Promise<void> | null = null
  /** Recebe e prepara. Um de cada vez, mesmo que duas telas peçam juntas. */
  const passo = () => andando ??= (async () => { await receber(p); await prepararFila(p) })().catch((e: Error) => registrar(p.banco, p.agora(), 'sistema', 'falha ao preparar a fila', null, e.message)).finally(() => { andando = null })
  const quem = (c: Context) => USUARIOS.find((u) => u.id === getCookie(c, 'quem')) ?? null
  const ctx = (c: Context, erro?: string): Contexto => ({ quem: quem(c), hoje: dia(p.agora()), aviso: AVISOS.get(c.req.query('ok') ?? ''), erro, entendimento: p.entendimento.nome })
  const registro = (id: number) => p.banco.prepare('select em, quem, acao, detalhe from registro where caso = ? order by id').all(id) as Registro[]
  const AVISOS = new Map(Object.entries({ enviado: 'Resposta enviada.', rejeitado: 'Rascunho rejeitado. O caso agora é de uma pessoa.', salvo: 'Rascunho da política salvo.', publicada: 'Nova versão publicada. Os rascunhos abertos foram refeitos com ela.', descartada: 'Mudança descartada.', resolvido: 'Situação atualizada.' }))

  app.use(bodyLimit({ maxSize: 200_000 }))
  app.use(async (c, next) => {
    const casa = new URL(c.req.url).host
    if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(casa)) return c.text('Acesso recusado.', 403)
    // Um site aberto em outra aba não pode aprovar nada em seu nome.
    if (c.req.method !== 'GET' && c.req.header('origin') !== `http://${casa}`) return c.text('Acesso recusado.', 403)
    await next()
    // Com 'no-referrer' o navegador esconderia a origem até nos nossos formulários, e o teste acima recusaria todos.
    c.header('content-security-policy', "default-src 'none'; style-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
    c.header('x-content-type-options', 'nosniff'); c.header('referrer-policy', 'same-origin')
    if (!c.req.path.endsWith('.css')) c.header('cache-control', 'no-store')
  })
  app.onError((e, c) => {
    if (e instanceof Recusa) return c.html(pagina('Não foi possível', ctx(c, e.message), VOLTAR), 409)
    if (e instanceof z.ZodError) return c.html(pagina('Não foi possível', ctx(c, 'O pedido veio incompleto.'), VOLTAR), 400)
    registrar(p.banco, p.agora(), 'sistema', 'erro inesperado', null, e.message)
    return c.html(pagina('Não foi possível', ctx(c, 'Algo falhou aqui dentro. Ficou anotado no painel.'), VOLTAR), 500)
  })

  app.get('/estilo.css', (c) => c.body(ESTILO, 200, { 'content-type': 'text/css; charset=utf-8' }))
  app.post('/entrar', async (c) => {
    const u = z.enum(USUARIOS.map((x) => x.id)).parse((await c.req.parseBody())['quem'])
    setCookie(c, 'quem', u, { httpOnly: true, sameSite: 'Strict', path: '/' })
    return c.redirect('/', 303)
  })
  app.get('/', async (c) => { await Promise.race([passo(), new Promise((ok) => setTimeout(ok, 1500).unref())]); return c.html(pagina('Casos', ctx(c), lista(casos(p.banco), dia(p.agora()), LIMITES.resposta))) })
  app.get('/caso/:id', (c) => {
    const x = caso(p.banco, Id.parse(c.req.param('id')))
    if (!x) return c.html(pagina('Caso não encontrado', ctx(c), VOLTAR), 404)
    return c.html(pagina(`Caso ${x.id}`, ctx(c), umCaso(x, ctx(c), politicaPublicada(p.banco), registro(x.id), p.agora().getTime(), Boolean(p.banco.prepare("select 1 from respostas where caso = ? and situacao = 'incerto'").get(x.id)))))
  })
  app.post('/caso/:id/aprovar', async (c) => {
    const id = Id.parse(c.req.param('id'))
    const f = z.object({ impressao: Visto, texto: z.string(), aberto: z.coerce.number().optional() }).parse(await c.req.parseBody())
    const s = f.aberto ? Math.round((p.agora().getTime() - f.aberto) / 1000) : null
    const r = await aprovar(p, quem(c), { id, impressao: f.impressao, texto: f.texto, segundos: s !== null && s >= 0 && s < 86_400 ? s : null })
    return c.redirect(r === 'enviado' ? '/?ok=enviado' : `/caso/${id}`, 303)
  })
  app.post('/caso/:id/rejeitar', async (c) => {
    const f = z.object({ impressao: Visto, porque: z.string() }).parse(await c.req.parseBody())
    rejeitar(p, quem(c), Id.parse(c.req.param('id')), f.impressao, f.porque)
    return c.redirect(`/caso/${c.req.param('id')}?ok=rejeitado`, 303)
  })
  app.post('/caso/:id/incerto', async (c) => {
    resolverIncerto(p, quem(c), Id.parse(c.req.param('id')), z.object({ chegou: z.enum(['sim', 'nao']) }).parse(await c.req.parseBody()).chegou === 'sim')
    return c.redirect('/?ok=resolvido', 303)
  })

  app.get('/politica', (c) => c.html(pagina('Política de trocas e entregas', ctx(c), politicaPublicadaTela(publicadas(p), emEdicao(p), quem(c)))))
  app.post('/politica/abrir', async (c) => {
    abrirRascunho(p, quem(c), z.object({ versao: Id.optional() }).parse(await c.req.parseBody()).versao)
    return c.redirect('/politica/mudanca', 303)
  })
  app.get('/politica/mudanca', (c) => {
    const v = emEdicao(p)
    if (!v) return c.redirect('/politica', 303)
    const erros = impedimentos(v)
    return c.html(pagina('Mudança na política', ctx(c), mudanca(v, quem(c), erros, diferencas(p, v), erros.length ? null : efeito(p, v, todos))))
  })
  app.post('/politica/salvar', async (c) => {
    const f = z.object({ id: Id, impressao: Visto }).catchall(z.string()).parse(await c.req.parseBody())
    const v = emEdicao(p)
    const mudancas = (v?.regras ?? []).map((r) => ({ codigo: r.codigo, texto: String(f[r.codigo] ?? r.texto).replaceAll('\r\n', '\n'), campos: Object.fromEntries(Object.keys(r.campos).flatMap((n) => { const x = f[`${r.codigo}.${n}`]; return x === undefined ? [] : [[n, String(x)]] })) }))
    salvarRascunho(p, quem(c), f.id, f.impressao, mudancas)
    return c.redirect('/politica/mudanca?ok=salvo', 303)
  })
  app.post('/politica/publicar', async (c) => {
    const f = z.object({ id: Id, impressao: Visto, viu: z.string().optional() }).parse(await c.req.parseBody())
    publicar(p, quem(c), f.id, f.impressao, f.viu === 'sim')
    return c.redirect('/politica?ok=publicada', 303)
  })
  app.post('/politica/descartar', async (c) => {
    descartar(p, quem(c), z.object({ id: Id }).parse(await c.req.parseBody()).id)
    return c.redirect('/politica?ok=descartada', 303)
  })
  app.get('/painel', (c) => c.html(pagina('Painel', ctx(c), painel(p.banco, dia(p.agora()), LIMITES.tela.aprovacao_rapida_segundos, LIMITES.resposta))))
  return app
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href.toLowerCase().endsWith('/servidor.ts')) {
  const comModelo = process.argv.includes('--modelo')
  const montar = () => {
    const pasta = process.env['DADOS'] ?? fileURLToPath(new URL('./dados/', import.meta.url))
    mkdirSync(pasta, { recursive: true })
    const banco = abrirBanco(join(pasta, 'demonstracao.sqlite'), carregarPolitica())
    // A fila de exemplo nasce uma vez. O dia em que nasceu fica no banco, para fechar e abrir sem perder nem repetir nada.
    let inicio = banco.pragma('user_version', { simple: true }) as number
    if (!inicio) { inicio = Number(dia(new Date()).replaceAll('-', '')); banco.pragma(`user_version = ${inicio}`) }
    const todos = exemplos(), demo = demonstracao(todos, String(inicio).replace(/(....)(..)(..)/, '$1-$2-$3'))
    return criarApp({
      banco, chamados: new ChamadosSimulado(demo.fila), pedidos: new PedidosSimulado(demo.pedidos), agora: () => new Date(),
      entendimento: comModelo ? new EntendimentoModelo('qwen3.5:9b, neste computador', new Ollama('http://127.0.0.1:11434', 'qwen3.5:9b', '', true)) : new EntendimentoGravado(todos),
    }, todos)
  }
  const porta = Number(process.env['PORTA'] ?? 4310)
  let app: ReturnType<typeof criarApp> | undefined
  // O banco só abre depois que a porta é nossa: uma segunda janela não mexe no que a primeira está fazendo.
  const s = serve({ fetch: (r) => (app ??= montar()).fetch(r), hostname: '127.0.0.1', port: porta }, () => {
    app ??= montar()
    const endereco = `http://127.0.0.1:${porta}/`
    console.log(`As telas estão em ${endereco}\nPara fechar, feche esta janela.`)
    if (process.platform === 'win32' && !process.env['SEM_NAVEGADOR']) spawn('cmd', ['/c', 'start', '', endereco], { detached: true, stdio: 'ignore' }).on('error', () => {}).unref()
  })
  s.on('error', (e: NodeJS.ErrnoException) => { console.error(e.code === 'EADDRINUSE' ? `As telas já estão abertas em http://127.0.0.1:${porta}/` : e.message); process.exit(1) })
}
