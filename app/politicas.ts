// A política: rascunho, efeito nas respostas, aprovação por outra pessoa, versão e volta.
import { createHash } from 'node:crypto'
import { tirarDadosPessoais } from '../src/dados-pessoais.ts'
import { preparar } from '../src/fluxo.ts'
import { problemas, type Politica, type Regra, type Versao } from '../src/politica.ts'
import { casos, registrar, versoes, type Usuario, type VersaoGuardada } from './banco.ts'
import type { Exemplo } from './conectores.ts'
import { dia, Recusa, refazer, responder, semTextoVencido, type Pecas } from './servico.ts'

const podeEditar = (u: Usuario | null): u is Usuario => u?.papel === 'lider' || u?.papel === 'juridico'
export const publicadas = (p: Pecas) => versoes(p.banco).filter((v) => v.situacao === 'publicada')
export const emEdicao = (p: Pecas) => versoes(p.banco).find((v) => v.situacao === 'rascunho') ?? null
export const comoVersao = (v: VersaoGuardada): Versao => ({ versao: v.versao ?? 0, vigente_desde: v.vigente_desde ?? '2000-01-01', situacao: 'publicada', aprovada_por: v.aprovada_por ?? '', regras: v.regras })
export const impedimentos = (v: VersaoGuardada) => [...problemas(comoVersao(v)), ...v.regras.filter((r) => !r.texto).map((r) => `${r.codigo}: o texto está vazio.`)]
export const impressaoDaPolitica = (v: VersaoGuardada) => createHash('sha256').update(JSON.stringify([v.id, v.regras])).digest('hex').slice(0, 24)

/** Copia uma versão para editar. Copiar uma antiga é o jeito de voltar atrás: passa pela mesma aprovação. */
export function abrirRascunho(p: Pecas, quem: Usuario | null, deVersao?: number): number {
  if (!podeEditar(quem)) throw new Recusa('Só líder ou jurídico edita a política.')
  if (emEdicao(p)) throw new Recusa('Já existe uma mudança em andamento. Termine ou descarte antes de abrir outra.')
  const base = deVersao === undefined ? publicadas(p).at(-1) : publicadas(p).find((v) => v.versao === deVersao)
  if (!base) throw new Recusa('Essa versão não existe.')
  const id = Number(p.banco.prepare("insert into politica (situacao, regras, editores, baseada_em) values ('rascunho', ?, ?, ?)").run(JSON.stringify(base.regras), JSON.stringify([quem.id]), base.versao).lastInsertRowid)
  registrar(p.banco, p.agora(), quem.nome, 'abriu uma mudança na política', null, `a partir da versão ${base.versao}`)
  return id
}

export type Mudanca = { codigo: string; texto: string; campos: Record<string, string> }
export function salvarRascunho(p: Pecas, quem: Usuario | null, id: number, visto: string, mudancas: Mudanca[]): string[] {
  if (!podeEditar(quem)) throw new Recusa('Só líder ou jurídico edita a política.')
  const v = emEdicao(p)
  if (v?.id !== id) throw new Recusa('Esta mudança não está mais aberta.')
  if (impressaoDaPolitica(v) !== visto) throw new Recusa('Outra pessoa salvou depois que você abriu a página. Leia de novo.')
  const regras = v.regras.map((r): Regra => {
    const m = mudancas.find((x) => x.codigo === r.codigo)
    if (!m) return r
    const campos = Object.fromEntries(Object.entries(r.campos).map(([nome, c]) => {
      const novo = m.campos[nome]?.trim()
      if (novo === undefined) return [nome, c]
      return [nome, { ...c, valor: typeof c.valor === 'number' ? (/^\d{1,4}$/.test(novo) ? Number(novo) : 0) : novo.split('\n').map((x) => x.trim()).filter(Boolean) }]
    }))
    return { ...r, texto: m.texto.trim(), campos }
  })
  if (JSON.stringify(regras) === JSON.stringify(v.regras)) return impedimentos(v)
  const editores = [...new Set([...v.editores, quem.id])]
  p.banco.prepare('update politica set regras = ?, editores = ? where id = ?').run(JSON.stringify(regras), JSON.stringify(editores), id)
  registrar(p.banco, p.agora(), quem.nome, 'editou a política', null, diferencas(p, { ...v, regras }).map((d) => d.codigo).join(', ') || 'sem diferença')
  return impedimentos({ ...v, regras })
}

export function diferencas(p: Pecas, v: VersaoGuardada): { codigo: string; antes: Regra | undefined; depois: Regra }[] {
  const atual = publicadas(p).at(-1)!.regras
  return v.regras.map((depois) => ({ codigo: depois.codigo, antes: atual.find((r) => r.codigo === depois.codigo), depois })).filter((d) => JSON.stringify(d.antes) !== JSON.stringify(d.depois))
}

export type Efeito = { testados: number; mudaram: { mensagem: string; antes: string; depois: string }[] }
/** Refaz as respostas dos casos de teste do tipo alterado e mostra o que mudaria. Não usa o modelo: o que ele entendeu está gravado. */
export function efeito(p: Pecas, v: VersaoGuardada, exemplos: Exemplo[]): Efeito {
  const tipos = new Set(diferencas(p, v).map((d) => d.depois.tipo))
  const original = publicadas(p)[0]!.regras
  const uma = (x: VersaoGuardada): Politica => ({ versoes: [comoVersao(x)] })
  const antes = uma(publicadas(p).at(-1)!), depois = uma(v)
  const dizer = (e: Exemplo, politica: Politica) => {
    const c = preparar(e.caso), r = c.barrado ?? semTextoVencido(responder(e.id!, c.mensagem, c.pedidos, e.caso.hoje, politica), politica.versoes[0]!.regras, original)
    return r.texto ?? `Vai para uma pessoa. ${r.explicacao}`
  }
  const alvo = exemplos.filter((e) => e.id?.assuntos.some((a) => tipos.has(a.tipo as Regra['tipo'])))
  const mudaram = alvo.map((e) => ({ mensagem: tirarDadosPessoais(e.caso.mensagem), antes: dizer(e, antes), depois: dizer(e, depois) })).filter((x) => x.antes !== x.depois)
  return { testados: alvo.length, mudaram }
}

export function publicar(p: Pecas, quem: Usuario | null, id: number, visto: string, viuEfeito: boolean): number {
  if (quem?.papel !== 'juridico') throw new Recusa('Só o jurídico publica a política.')
  const v = emEdicao(p)
  if (v?.id !== id) throw new Recusa('Esta mudança não está mais aberta.')
  if (v.editores.includes(quem.id)) throw new Recusa('Quem editou não aprova. Peça a outra pessoa.')
  if (impressaoDaPolitica(v) !== visto) throw new Recusa('O texto mudou depois que você abriu a página. Leia de novo.')
  if (!viuEfeito) throw new Recusa('Marque que você viu o efeito nas respostas.')
  const erros = impedimentos(v)
  if (erros.length) throw new Recusa(erros.join(' '))
  if (!diferencas(p, v).length) throw new Recusa('Não há nenhuma mudança para publicar.')
  const versao = Math.max(...publicadas(p).map((x) => x.versao!)) + 1
  p.banco.transaction(() => {
    p.banco.prepare("update politica set situacao = 'publicada', versao = ?, aprovada_por = ?, vigente_desde = ? where id = ?").run(versao, quem.nome, dia(p.agora()), id)
    registrar(p.banco, p.agora(), quem.nome, 'publicou a política', null, `versão ${versao}`)
    // Nenhum rascunho feito com a regra antiga pode ser aprovado.
    for (const c of casos(p.banco)) if (c.situacao === 'rascunho' || (c.situacao === 'pessoa' && (c.motivo === 'nao' || c.motivo === 'falta'))) refazer(p, c.id, `política versão ${versao}`)
  })()
  return versao
}

export function descartar(p: Pecas, quem: Usuario | null, id: number): void {
  if (!podeEditar(quem)) throw new Recusa('Só líder ou jurídico descarta a mudança.')
  if (emEdicao(p)?.id !== id) throw new Recusa('Esta mudança não está mais aberta.')
  p.banco.prepare("update politica set situacao = 'descartada' where id = ?").run(id)
  registrar(p.banco, p.agora(), quem.nome, 'descartou a mudança na política')
}
