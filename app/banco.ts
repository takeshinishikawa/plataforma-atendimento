// O banco é um arquivo SQLite. Um programa só escreve nele.
import Database from 'better-sqlite3'
import type { Politica, Regra, Versao } from '../src/politica.ts'
import type { Alerta, Assunto, Pedido } from '../src/tipos.ts'

export type Papel = 'atendente' | 'lider' | 'juridico' | 'ti'
export type Usuario = { id: string; nome: string; papel: Papel }
/** Pessoas fictícias da loja. Não há senha: isto é uma demonstração, e o login é assunto da etapa 7. */
export const USUARIOS: Usuario[] = [
  { id: 'julia', nome: 'Júlia', papel: 'atendente' }, { id: 'carlos', nome: 'Carlos', papel: 'lider' },
  { id: 'beatriz', nome: 'Beatriz', papel: 'juridico' }, { id: 'otavio', nome: 'Otávio', papel: 'juridico' }, { id: 'renato', nome: 'Renato', papel: 'ti' },
]
export const PAPEIS: Record<Papel, string> = { atendente: 'atendente', lider: 'líder', juridico: 'jurídico', ti: 'TI' }

export type Situacao = 'novo' | 'rascunho' | 'pessoa' | 'enviado' | 'incerto'
export type CasoGuardado = {
  id: number; externo: string; remetente: string; recebido: string; mensagem: string; pedidos: Pedido[]; situacao: Situacao; motivo: string | null; explicacao: string | null
  alertas: Alerta[]; assuntos: Assunto[]; regras: string[]; tarefas: string[]; texto: string | null; revisao: number; versao_politica: number | null; modelo: string | null; preparado: string | null; erro: string | null
}
export type VersaoGuardada = { id: number; versao: number | null; situacao: 'rascunho' | 'publicada' | 'descartada'; regras: Regra[]; editores: string[]; aprovada_por: string | null; vigente_desde: string | null; baseada_em: number | null }

const ESQUEMA = `
create table if not exists casos (
  id integer primary key, externo text not null unique, remetente text not null, recebido text not null, mensagem text not null, pedidos text not null,
  situacao text not null default 'novo' check (situacao in ('novo','rascunho','pessoa','enviado','incerto')),
  motivo text, explicacao text, alertas text not null default '[]', assuntos text not null default '[]', regras text not null default '[]', tarefas text not null default '[]', texto text,
  revisao integer not null default 1, versao_politica integer, modelo text, preparado text, erro text
) strict;
create table if not exists respostas (
  id integer primary key, caso integer not null references casos(id), revisao integer not null, texto text not null, da_ia integer not null, editado integer not null,
  aprovado_por text not null check (length(aprovado_por) > 0), aprovado_em text not null, segundos integer,
  situacao text not null check (situacao in ('enviando','enviado','incerto','falhou'))
) strict;
-- A mesma mensagem do cliente nunca recebe duas respostas. Só uma falha confirmada libera outra tentativa.
create unique index if not exists uma_resposta on respostas (caso, revisao) where situacao <> 'falhou';
create table if not exists politica (
  id integer primary key, versao integer unique, situacao text not null check (situacao in ('rascunho','publicada','descartada')), regras text not null,
  editores text not null default '[]', aprovada_por text, vigente_desde text, baseada_em integer,
  check (situacao <> 'publicada' or (versao is not null and aprovada_por is not null and vigente_desde is not null))
) strict;
create table if not exists registro (id integer primary key, em text not null, quem text not null, acao text not null, caso integer, detalhe text not null default '') strict;
create trigger if not exists registro_sem_edicao before update on registro begin select raise(abort, 'o registro não pode ser alterado'); end;
create trigger if not exists registro_sem_exclusao before delete on registro begin select raise(abort, 'o registro não pode ser apagado'); end;
create trigger if not exists politica_publicada before update on politica when old.situacao = 'publicada' begin select raise(abort, 'versão publicada não muda'); end;
create trigger if not exists politica_fica before delete on politica begin select raise(abort, 'versões da política ficam para sempre'); end;
`
export type Banco = Database.Database

export function abrirBanco(arquivo: string, inicial: Politica): Banco {
  const b = new Database(arquivo)
  b.pragma('journal_mode = WAL'); b.pragma('foreign_keys = ON')
  b.exec(ESQUEMA)
  if (!b.prepare('select 1 from politica').get()) {
    const p = b.prepare("insert into politica (versao, situacao, regras, aprovada_por, vigente_desde) values (?, 'publicada', ?, ?, ?)")
    for (const v of inicial.versoes) p.run(v.versao, JSON.stringify(v.regras), v.aprovada_por, v.vigente_desde)
  }
  // Se o programa caiu no meio de um envio, não dá para saber se chegou. Uma pessoa confere, e nada é reenviado sozinho.
  b.transaction(() => {
    b.exec("update casos set situacao = 'incerto' where id in (select caso from respostas where situacao = 'enviando')")
    b.exec("update respostas set situacao = 'incerto' where situacao = 'enviando'")
  })()
  return b
}

const lerCaso = (l: Record<string, unknown>): CasoGuardado => ({ ...l, ...Object.fromEntries(['pedidos', 'alertas', 'assuntos', 'regras', 'tarefas'].map((c) => [c, JSON.parse(l[c] as string)])) }) as CasoGuardado
export const caso = (b: Banco, id: number): CasoGuardado | null => { const l = b.prepare('select * from casos where id = ?').get(id) as Record<string, unknown> | undefined; return l ? lerCaso(l) : null }
export const casos = (b: Banco): CasoGuardado[] => (b.prepare('select * from casos order by recebido, id').all() as Record<string, unknown>[]).map(lerCaso)

const lerVersao = (l: Record<string, unknown>) => ({ ...l, regras: JSON.parse(l['regras'] as string), editores: JSON.parse(l['editores'] as string) }) as VersaoGuardada
export const versoes = (b: Banco): VersaoGuardada[] => (b.prepare('select * from politica order by id').all() as Record<string, unknown>[]).map(lerVersao)

/** Só versões publicadas chegam ao núcleo. */
export function politicaPublicada(b: Banco): Politica {
  return { versoes: versoes(b).filter((v) => v.situacao === 'publicada').map((v): Versao => ({ versao: v.versao!, vigente_desde: v.vigente_desde!, situacao: 'publicada', aprovada_por: v.aprovada_por!, regras: v.regras })) }
}

export function registrar(b: Banco, em: Date, quem: string, acao: string, idCaso: number | null = null, detalhe = ''): void {
  b.prepare('insert into registro (em, quem, acao, caso, detalhe) values (?, ?, ?, ?, ?)').run(em.toISOString(), quem, acao, idCaso, detalhe)
}
