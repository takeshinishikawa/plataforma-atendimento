import { readFileSync } from 'node:fs'

export type Tipo = 'atraso' | 'arrependimento' | 'defeito'
export type Campo = {
  valor: number | string[]
  fonte: string
  melhor?: 'maior' | 'menor'
  minimo_legal?: number
  maximo_legal?: number
}
export type Regra = { codigo: string; tipo: Tipo; titulo: string; texto: string; campos: Record<string, Campo> }
export type Versao = { versao: number; vigente_desde: string; situacao: 'rascunho' | 'publicada'; aprovada_por: string; regras: Regra[] }
export type Politica = { versoes: Versao[] }

export function carregarPolitica(): Politica {
  const politica = JSON.parse(readFileSync(new URL('../politica/politica.json', import.meta.url), 'utf8')) as Politica
  const erros = politica.versoes.flatMap(problemas)
  if (erros.length) throw new Error(`Política inválida:\n${erros.join('\n')}`)
  return politica
}

/** O que impede uma versão de ser publicada. */
export function problemas(v: Versao): string[] {
  const erros: string[] = []
  const codigos = v.regras.map((r) => r.codigo)
  if (new Set(codigos).size !== codigos.length) erros.push('Há códigos de regra repetidos.')
  for (const r of v.regras) {
    for (const [nome, c] of Object.entries(r.campos)) {
      const onde = `${r.codigo}.${nome}`
      if (typeof c.valor === 'number') {
        if (!Number.isInteger(c.valor) || c.valor <= 0) erros.push(`${onde}: precisa ser um número inteiro positivo.`)
        if (c.minimo_legal !== undefined && c.valor < c.minimo_legal) erros.push(`${onde}: ${c.valor} é menor que o mínimo da lei, ${c.minimo_legal} (${c.fonte}).`)
        if (c.maximo_legal !== undefined && c.valor > c.maximo_legal) erros.push(`${onde}: ${c.valor} é maior que o máximo da lei, ${c.maximo_legal} (${c.fonte}).`)
        if (!c.melhor) erros.push(`${onde}: falta dizer se maior ou menor é melhor para o cliente.`)
      } else if (!c.valor.length) erros.push(`${onde}: a lista está vazia.`)
    }
    for (const parte of [r.titulo, r.texto]) {
      // Número escrito à mão no texto é um segundo lugar para esquecer de atualizar.
      if (/\d/.test(parte.replace(/\{\{[^}]+\}\}/g, '').replace(/\bregra [ADE]\d\b/g, ''))) erros.push(`${r.codigo}: há um número escrito direto no texto. Use um campo.`)
      for (const m of parte.matchAll(/\{\{([A-Z]\d+)\.(\w+)\}\}/g)) {
        if (!v.regras.find((x) => x.codigo === m[1])?.campos[m[2]!]) erros.push(`${r.codigo}: aponta para ${m[1]}.${m[2]}, que não existe.`)
      }
    }
  }
  return erros
}

function emTexto(valor: number | string[]): string {
  if (typeof valor === 'number') return String(valor)
  return valor.length < 2 ? valor.join('') : `${valor.slice(0, -1).join(', ')} ou ${valor.at(-1)}`
}

/** Regras já com os valores no lugar dos campos. */
export function preencher(regras: Regra[]): Regra[] {
  const trocar = (t: string) => t.replace(/\{\{([A-Z]\d+)\.(\w+)\}\}/g, (_, codigo: string, nome: string) => {
    const campo = regras.find((r) => r.codigo === codigo)?.campos[nome]
    if (!campo) throw new Error(`Campo ${codigo}.${nome} não existe.`)
    return emTexto(campo.valor)
  })
  return regras.map((r) => ({ ...r, titulo: trocar(r.titulo), texto: trocar(r.texto) }))
}

export type Aplicavel = { versao: number; regras: Regra[] }

/**
 * Regras que valem para um pedido.
 * Base: a versão atual. Se a versão do dia da compra era melhor para o cliente num prazo, vale o prazo dela.
 */
export function regrasDoPedido(politica: Politica, comprado: string, hoje: string): Aplicavel {
  const publicadas = politica.versoes.filter((v) => v.situacao === 'publicada').sort((a, b) => a.vigente_desde.localeCompare(b.vigente_desde))
  const vigenteEm = (dia: string) => publicadas.filter((v) => v.vigente_desde <= dia).at(-1) ?? publicadas[0]
  const atual = vigenteEm(hoje)
  const daCompra = vigenteEm(comprado)
  if (!atual || !daCompra) throw new Error('Não há versão publicada da política.')
  const regras = atual.regras.map((r) => {
    const antiga = daCompra.regras.find((x) => x.codigo === r.codigo)
    if (!antiga) return r
    const campos = Object.fromEntries(Object.entries(r.campos).map(([nome, c]) => {
      const a = antiga.campos[nome]
      if (typeof c.valor !== 'number' || typeof a?.valor !== 'number') return [nome, c]
      const antigaMelhor = c.melhor === 'maior' ? a.valor > c.valor : a.valor < c.valor
      return [nome, antigaMelhor ? { ...c, valor: a.valor } : c]
    }))
    return { ...r, campos }
  })
  return { versao: atual.versao, regras }
}

export function numero(regras: Regra[], codigo: string, campo: string): number {
  const v = regras.find((r) => r.codigo === codigo)?.campos[campo]?.valor
  if (typeof v !== 'number') throw new Error(`Falta o prazo ${codigo}.${campo} na política.`)
  return v
}

export function opcoes(regras: Regra[], codigo: string): string[] {
  const v = regras.find((r) => r.codigo === codigo)?.campos['opcoes']?.valor
  if (!Array.isArray(v)) throw new Error(`Faltam as opções da regra ${codigo} na política.`)
  return v
}

export { emTexto }
