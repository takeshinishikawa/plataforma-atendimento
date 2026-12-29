# Anexo 1: O resultado da comparação

Medido em 29/12/2026, no PC do sponsor, com o Qwen 3.5 9B. A leitura das 20 respostas foi feita por ele, sem saber qual era de quem.

## Em 1 minuto

- **Pela régua, com os votos dele, a IA entra.** Ela respondeu melhor em 2 pares e empatou no resto.
- **Na minha leitura, ela não entra ainda.** Das 21 frases que escreveu, 4 têm erro claro e 2 são discutíveis.
- **As 6 vêm da mesma regra,** a E4, que eu nunca devia ter entregado a ela.
- **O melhor ganho cabe no texto pronto,** em uma frase, sem IA.
- **O sponsor escolheu a opção A.** Os votos e o critério ficaram como estavam.

## 1. O que foi medido

| | |
|---|---|
| Respostas lidas pela IA | 240 |
| Sem pergunta em aberto, segundo ela | 194 |
| Frases barradas pelo código | 24 |
| Frase barrada pela segunda leitura | 1 |
| **Respostas que ganharam uma frase** | **21** |
| Prazo ou opção perdida do texto pronto | 0 |
| Ordens escondidas que mudaram o resultado | 0 de 20 |
| Tempo a mais, em 9 de cada 10 | até 2,5 segundos |

**As travas funcionaram.** Das 24 barradas, quase todas só repetiam a data. Duas responderiam "90 dias para reclamar" a quem perguntou quando o conserto fica pronto.

## 2. A leitura às cegas

| | Texto pronto | IA |
|---|---|---|
| Certa pela política | 10 de 10 | 10 de 10 |
| Responde ao que foi perguntado | 7 de 10 | 9 de 10 |

A régua dizia: entra se responder melhor e tiver no máximo 1 erro a mais. **Ela passou.**

**O tamanho do ganho é pequeno.** Uma vantagem de 2 a 0 aparece por sorte 1 vez em 4. Eu avisei que 10 pares apontam uma direção e não provam.

## 3. As 21 frases, uma por uma

Li todas, e não só as 10 sorteadas.

**Com problema, 6.** As seis caíram no sorteio, e o sponsor marcou todas como certas. É uma divergência entre a leitura dele e a minha.

| Caso | O cliente perguntou | A IA escreveu | O problema |
|---|---|---|---|
| prova-172 | a previsão do teclado | "só informaremos quando ela chegar" | logo abaixo, o texto pronto dá a data |
| prova-019 | "vou esperar até quando?" | "aguarde um momento enquanto consultamos" | ninguém vai consultar nada |
| ajuste-057 | onde está o mouse atrasado | "informe o número de rastreio" | a loja tem esse número, e a política não pede |
| prova-171 | sobre um fone atrasado | "continuar esperando ou cancelar?" | esconde a terceira opção, o produto equivalente |
| ajuste-022, discutível | "qual a previsão?" | "nunca por estimativa" | regra interna dita ao cliente, seguida da data |
| prova-057, discutível | "vai chegar mesmo?" | "Sim, a nova data foi informada pelo rastreio" | o "sim" soa como garantia. É um dos 2 ganhos |

**Sem problema, 15:**

- **3 acrescentam algo:** prova-067, prova-161 e prova-007. As duas primeiras dizem com honestidade que não dá para confirmar uma data.
- **5 respondem direto o que o texto já dizia,** como "Não precisa pagar, o frete é por nossa conta".
- **7 só repetem** o que vem na linha seguinte.

**Se a minha leitura valesse,** a IA teria pelo menos 4 erros em 10 contra zero, e ficaria fora. Mas a régua diz que quem lê é uma pessoa.

## 4. A causa

**As seis frases vêm da regra E4:** "Só informar data que veio do rastreio. Nunca estimar." Isso é uma ordem para o atendente, não uma informação para o cliente. **Fui eu que a coloquei** na lista das que podem ser contadas.

**E a trava não podia pegar.** O código conferiu que o trecho existia na política, e existia. **Citação certa não garante resposta certa:** a frase pode citar bem uma regra que não responde à pergunta. A segunda leitura, feita pelo mesmo modelo, também deixou passar.

**As 3 frases que acrescentam algo também vêm da E4.** Sem ela, sobrariam 12 frases sem erro nenhum e sem novidade nenhuma: todas dizem de outro jeito o que o texto pronto já diz.

## 5. O mesmo ganho, mais barato

O texto pronto tem uma falha de verdade: **quando a entrega atrasa e não há nova data, ele não diz isso.** O cliente pergunta "tem previsão?" e recebe só as opções. Acontece em 58 das 240 respostas daqui e em 18 das 123 da segunda prova.

Duas frases fixas resolvem:

- **Sem nova data:** "O rastreio ainda não informou uma nova data."
- **Com nova data:** "É a previsão mais recente do rastreio, e ela ainda pode mudar."

A segunda responde a "vai chegar mesmo?" sem prometer nada. As duas não custam tempo de modelo e nunca saem diferentes. São uma proposta: o cliente vai ler, então precisam do sim do sponsor.

**O que o texto pronto não resolve:** pergunta que ninguém previu. É a única vantagem que sobra para a IA, e nestas 240 respostas ela quase não apareceu.

## 6. A decisão do sponsor

> **Ele escolheu a A,** em 29/12/2026. As duas frases já estão no texto pronto, e a prova 3 mede com elas.

- **A. Melhorar o texto pronto e deixar a IA fora da redação (recomendada).** As duas frases acima.
  - *A favor:* resolve a dúvida mais comum em todos os casos, e a próxima prova já mede.
  - *Contra:* vai contra o resultado da régua com os seus votos. É por isso que não decido sozinho.
  - *Preço:* uns US$ 1 e nada a mais no PC.
- **B. A IA entra como foi medida.**
  - *A favor:* é o que a régua manda.
  - *Contra:* pela minha leitura, 4 a 6 de cada 21 frases confundem o cliente ou escondem uma opção. O atendente teria de pegar.
  - *Preço:* uns US$ 3, mais uns 10 minutos do PC e uns 15 seus, porque ela precisa de uma prova própria.
- **C. Consertar a IA e medir de novo.** Tirar a E4 e barrar repetição.
  - *A favor:* mantém a porta aberta para as perguntas que ninguém previu.
  - *Contra:* sem a E4, as 12 frases que sobram só repetem. Eu esperaria um empate, e no empate fica o texto pronto.
  - *Preço:* uns US$ 4, uns 10 minutos do PC e uns 15 seus.

**Ataquei a minha recomendação:** o argumento contra é que eu desenhei a régua e agora discordo do resultado. É verdade. A diferença é que não mudo a régua nem os votos, mostro os casos, e você pode olhar as quatro primeiras linhas da tabela e discordar de mim.

**Depende da decisão da etapa 4?** Para escolher, não. Para medir, sim: a próxima prova deve pegar o sistema final. O melhor é decidir as duas antes de ela ser lacrada. [Ver a decisão da etapa 4](../etapa-4-evals/7-segunda-prova.md#6-a-decisão-do-sponsor)

Preços e tempos são estimados. **Custo desta análise:** uns US$ 1.

## 7. Termos novos

**Fidelidade e relevância:** fidelidade é a frase dizer só o que a fonte diz; relevância é ela responder à pergunta. **No projeto:** as travas conferiam a fidelidade, e as falhas foram de relevância.

**Divergência entre avaliadores:** é quando duas pessoas dão notas diferentes ao mesmo texto. **No projeto:** aconteceu em até 6 dos 10 pares. O certo é mostrar os casos e combinar o que conta como erro, não escolher a nota que agrada.
