// Datas são sempre texto AAAA-MM-DD, sem hora nem fuso, para um prazo nunca mudar por causa do relógio.
const DIA = 86_400_000
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

function paraNumero(data: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data)
  if (!m) throw new Error(`Data inválida: ${data}`)
  const n = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  if (new Date(n).toISOString().slice(0, 10) !== data) throw new Error(`Data inexistente: ${data}`)
  return n
}

export function somarDias(data: string, dias: number): string {
  return new Date(paraNumero(data) + dias * DIA).toISOString().slice(0, 10)
}

export function diasEntre(de: string, ate: string): number {
  return Math.round((paraNumero(ate) - paraNumero(de)) / DIA)
}

export function porExtenso(data: string): string {
  paraNumero(data)
  const [ano, mes, dia] = data.split('-').map(Number) as [number, number, number]
  return `${dia === 1 ? '1º' : dia} de ${MESES[mes - 1]} de ${ano}`
}
