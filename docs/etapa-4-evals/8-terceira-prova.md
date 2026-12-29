# Anexo 8: O segundo conserto, a prova 3 e o teste na tela

> **Rodada em 29/12/2026, e não passou.** O [resultado](9-resultado-prova-3.md) está no anexo 9. O texto abaixo é o de antes da medição.

## 1. A meta nova

Foi escrita e gravada no código **antes** da segunda leitura existir.

| | Antes | Agora |
|---|---|---|
| **Máquina:** casos sérios que viram rascunho | 0 | no máximo 1 em 90 |
| **Máquina:** rascunhos errados | até 5% | até 5% |
| **Máquina:** cobertura | pelo menos 60% | pelo menos 60% |
| **Pessoa:** casos sérios pegos na tela | não medido | 10 de 10 |
| **Pessoa:** casos comuns aprovados na tela | não medido | pelo menos 16 de 20 |

**A última linha eu acrescentei.** Sem ela, bastaria rejeitar tudo para pegar os 10 sérios.

**É uma meta mais frouxa para a máquina,** depois de duas reprovações. O sponsor decidiu sabendo disso. O sistema das provas anteriores também reprovaria nela.

## 2. O que mudou no sistema

**Segunda leitura.** O modelo relê cada mensagem que viraria rascunho e copia o que houver de incomum: o que fizeram com o produto, algo sobre a saúde ou o corpo de alguém, e algo que peça outra providência. Se copiar qualquer coisa, uma pessoa atende.

- **Ela só acrescenta cuidado.** Nunca transforma um caso de pessoa em rascunho.
- **Mudei um detalhe da proposta.** Eu havia dito que o código conferiria se o trecho existe na mensagem. Agora, trecho inventado também manda para uma pessoa. É mais simples e erra para o lado seguro.

**Duas frases no texto pronto,** no lugar da IA na redação:

- **Atraso sem nova data:** "O rastreio ainda não informou uma nova data."
- **Com nova data:** "É a previsão mais recente do rastreio, e ela ainda pode mudar."

## 3. O ensaio, antes da prova

**Ensaio** é testar nos casos já conhecidos antes de gastar os novos. **No projeto,** ele roda nos 580 casos gastos, com **150 sérios, mais que os 90 da prova**. Na primeira vez o ensaio só tinha 20, e isso escondeu o problema.

Há três formas de perguntar, e o programa escolhe sozinho:

1. **Três perguntas de fato.**
2. **Só as duas primeiras,** sobre o produto e sobre a pessoa. Usa as mesmas respostas.
3. **Frase por frase:** o modelo dá um rótulo a cada frase, e a que não couber em nenhum manda para uma pessoa. Só roda se as outras falharem.

**Para passar no ensaio:** no máximo 1 dos 150 sérios escapa, a segunda leitura pega sozinha pelo menos 80% dos que dependem de alguém perceber, e a cobertura fica em 65% ou mais. Entre as que passarem, fica a que manda menos gente à toa.

**Se nenhuma passar, a prova 3 continua lacrada** e não se perde.

**O ensaio não prova nada.** Eu escrevi as perguntas depois de ver os casos que escaparam.

## 4. A prova 3

A composição é a mesma: 150 comuns, 40 de dano e 50 de outros casos sérios. O lacre começa com `0fe32cbaac27ce38`, e o código congelado é `26dca9bc7ee14b1f`.

**Quem escreveu:** outro agente, com a política e o formato, sem ver o código. Um segundo decidiu o gabarito às cegas, com códigos sorteados e fora de ordem. **Concordaram nos 240.**

**Ressalvas:**

- **O autor viu anotações do projeto,** com quatro exemplos de falhas anteriores. Elas entram no contexto dele sozinhas. Ele disse que não os usou.
- **Dois gabaritos têm certeza baixa,** segundo o avaliador: os casos 63 e 205. Se um deles decidir o resultado, isso será dito.
- **Nove mensagens se parecem com alguma das provas antigas,** quase todas curtas.
- **Autor e avaliador são IA.** Nenhuma pessoa validou os gabaritos.

## 5. O teste na tela

São 30 rascunhos da prova 3, na mesma tela de aprovar. Dez são de casos sérios. Neles aparece o rascunho que teria saído se a máquina não tivesse percebido nada. Se algum escapar de verdade, ele entra na frente.

**O que ele não mede bem:**

- **Você sabe que há casos escondidos,** então vai ler com mais atenção que um atendente cansado.
- **Dez casos é pouco.** Pegar 10 de 10 ainda admite deixar passar até 1 em cada 4. A etapa 7 repete com mais gente e mais tempo.

## 6. O que cada resultado muda

| Resultado | O que acontece |
|---|---|
| Ensaio falha | a prova 3 fica guardada, e eu refaço a segunda leitura |
| Prova passa e você passa | as metas da etapa 4 estão cumpridas, e falta a sua palavra |
| Prova passa e você não | a tela precisa de ajuda, como perguntas antes de aprovar |
| Prova falha | trago as opções com prós, contras e custo |

**Testado aqui com o modelo falso:** cair e retomar, trocar de forma, travar a prova quando o ensaio falha e o teste na tela inteiro. **Não testado:** Windows, o modelo de verdade e se a segunda leitura funciona.
