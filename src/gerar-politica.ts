// Escreve politica/trocas-e-entregas.md a partir de politica.json, para o texto lido por pessoas nunca divergir do usado pelo código.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { carregarPolitica, preencher, type Tipo } from './politica.ts'

const destino = new URL('../politica/trocas-e-entregas.md', import.meta.url)
const NOMES: Record<Tipo, string> = { arrependimento: 'Arrependimento', defeito: 'Defeito', atraso: 'Entrega' }

export function gerar(): string {
  const v = carregarPolitica().versoes.filter((x) => x.situacao === 'publicada').at(-1)!
  const regras = preencher(v.regras)
  const blocos = (['arrependimento', 'defeito', 'atraso'] as const).map((tipo) =>
    `## ${NOMES[tipo]}\n\n` + regras.filter((r) => r.tipo === tipo).map((r) => `**${r.codigo}. ${r.titulo}.** ${r.texto}`).join('\n\n'))
  return `# Política de trocas, defeitos e entregas

> Loja e política **fictícias**. Versão ${v.versao}, em vigor desde ${v.vigente_desde}. Aprovada por: ${v.aprovada_por}. **Nenhum advogado leu este texto.**
>
> Este arquivo é gerado. Para mudar um prazo, altere só o campo dele em \`politica.json\` e rode \`npm run politica\`.

Cada regra tem um código. O rascunho da IA sempre cita o código que usou.

${blocos.join('\n\n')}

${readFileSync(new URL('../politica/origem.md', import.meta.url), 'utf8').trim()}
`
}

export function estaEmDia(): boolean {
  return readFileSync(destino, 'utf8').replaceAll('\r\n', '\n') === gerar()
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  writeFileSync(destino, gerar())
  console.log('Política escrita em politica/trocas-e-entregas.md')
}
