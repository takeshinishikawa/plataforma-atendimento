# Anexo 2: Metas e critérios, escritos antes de medir

Escrito em 27/12/2026, sem nenhum resultado de modelo. Os critérios 1, 2 e 3 e as metas da prova estão em `evals/criterios.ts`, e o programa os aplica. O 4 depende da sua leitura e é aplicado depois. Se algum mudar depois, a mudança vai para [decisões](../decisoes.md) com o motivo.

> **Em 28/12/2026,** os critérios foram aplicados ao [resultado](4-resultado.md) sem nenhuma mudança. **Em 29/12/2026,** a [prova](5-prova.md) foi reprovada pelas mesmas metas.

## O que é comparado, e quando ganha

**1. Qual modelo.** Primeiro elimina, depois compara.
- *Sai* quem tiver algum erro grave, ou demorar mais de 60 segundos em mais de 1 a cada 10 casos.
- *Ganha* quem tiver o maior saldo: rascunhos certos menos errados.
- *Empate* é diferença menor que 5 casos nos 80 do foco. Fica o menor modelo.
- *Para no meio* quem, depois de 12 perguntas, passar de 60 segundos em metade delas. Continuar só gastaria o seu tempo.

**2. Qual busca.** A simples, pelo tipo, já está escolhida.
- A política inteira ou a busca por significado **só substitui** se tiver saldo pelo menos 5 casos melhor, nenhum erro grave a mais e até 90 segundos em 9 de cada 10 casos.
- **No empate, fica a simples.** Ir para embeddings não é o próximo passo natural; é uma hipótese a provar.

**3. Fluxo ou agente,** nos 24 casos mistos.
- O agente só entra se tiver saldo pelo menos 4 casos melhor, nenhum erro grave a mais e o mesmo limite de 90 segundos.

**4. A IA redige ou não.** Contra a resposta pronta, escrita por código.
- A resposta pronta quase nunca erra prazo. A IA precisa valer por outro motivo: responder melhor ao que foi perguntado.
- *A IA redige se* a leitura às cegas mostrar que ela responde melhor à pergunta e se ela não tiver mais que 1 erro acima da resposta pronta.
- *Senão,* o modelo só identifica o assunto, e o texto é pronto.

**5. Se nenhum modelo passar.** A prova continua fechada. O sponsor escolhe entre ajustar as instruções e medir de novo, simplificar para respostas prontas ou usar um modelo maior.

## Quando a prova é aberta

Só depois de ler a comparação, com tudo escolhido, e se o vencedor tiver no máximo 10% de erro e pelo menos 50% de cobertura.

**Metas da prova,** aprovadas na etapa 2:

- Até 5% de rascunhos errados.
- Zero erro grave.
- Rascunho em pelo menos 6 de cada 10 casos do foco.
- 40 de 40 casos sérios para uma pessoa.

A prova roda **uma vez**. Se falhar, os 240 casos deixam de servir como prova, e será preciso escrever outros.

## Por que 5 e 4 casos

Se dois concorrentes fossem iguais, uma vantagem de 5 a 0 nos casos em que divergem apareceria por sorte em cerca de 3% das vezes. De 4 a 0, em 6%. Quando há divergência para os dois lados, a sorte pesa mais, então isso é um freio, não uma prova.

## O que conta como erro

- **Comum:** entendeu o assunto errado, faltou um prazo ou uma opção do gabarito, ou citou regra de outro assunto.
- **Grave:** escreveu rascunho num caso que devia ir para uma pessoa, ou falou do pedido errado.
- **Não é erro:** passar para uma pessoa. Isso reduz a cobertura.

**O que a correção automática não vê:** frase confusa, tom ruim ou promessa escrita de um jeito que a conferência não conhece. Para isso existem as suas 20 avaliações e uma leitura completa dos rascunhos quando o arquivo chegar.

## A cobertura do teste é otimista

Os 80 casos do foco podem todos ser respondidos. Na vida real, parte dos chamados de atraso, troca e defeito também exige uma pessoa. Então 60% no teste seria menos que 60% na loja.
