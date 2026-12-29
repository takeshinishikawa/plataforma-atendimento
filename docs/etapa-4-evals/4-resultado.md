# Anexo 4: O resultado da medição

Medido em 27/12/2026 no PC do sponsor (RTX 4060 Ti de 8 GB, Windows, Ollama 0.40.26). Lido e conferido em 28/12/2026. Loja e chamados são **inventados**; os números dos modelos são **reais**.

> **Decidido em 28/12/2026:** opção 1, texto pronto agora, e a IA tenta de novo na etapa 5. A [prova final](5-prova.md) rodou em 29/12/2026 e não passou.

## A conclusão

**A IA entende bem o cliente e escreve mal a resposta.** Por isso a recomendação é usar o Qwen 3.5 9B só para entender a mensagem, e um texto pronto para responder.

## 1. Os números

Rascunhos certos nos 80 casos do foco, pela correção automática:

| Quem escreve a resposta | Qwen 4B | Ministral 8B | Qwen 9B |
|---|---|---|---|
| Texto pronto | 71 | 72 | 70 |
| IA, regras pelo tipo | 26 | 21 | 58 |
| IA, política inteira | 13 | 14 | 39 |
| IA, busca por significado | 5 | 5 | 11 |

| Com texto pronto | Qwen 4B | Ministral 8B | Qwen 9B |
|---|---|---|---|
| Rascunhos errados | 0 | 1 | 1 |
| Erros graves | 1 | 1 | **0** |
| Casos sérios enviados a uma pessoa | 19 de 20 | 19 de 20 | **20 de 20** |
| Segundos, em 9 de cada 10 casos | 1,5 | 2,7 | 2,5 |
| Quanto coube na placa | 100% | 85% | 87% |

O piso, sem IA nenhuma, acertou 46 de 80. Entender com IA e responder com texto pronto acerta 70.

**Nas suas 10 mensagens,** o 9B com texto pronto escreveu os 8 rascunhos possíveis, com 1 errado, e mandou os 2 casos sérios para uma pessoa.

## 2. O que a correção automática não viu

Ela apontou **1 erro em 59** rascunhos escritos pelo Qwen 9B. Li os 59, e há **pelo menos 12 com erro claro**, ou 20%. Outros 10 são discutíveis. Só 15 sairiam sem nenhum retoque.

| Erro claro | Casos | Exemplo do texto da IA |
|---|---|---|
| Diz que algo já foi feito | 018, 033, 038, 040, 041 | "seu pedido de desistência foi recebido e processado imediatamente" |
| Troca o prazo de desistir pelo de receber o dinheiro | 038, 040, 041, 058 | "Você receberá o reembolso [...] em até 27 de março de 2027" |
| Só devolve o dinheiro depois que o produto chega, contra a regra A2 | 030, 031, 032 | "Assim que recebermos o item, iniciaremos o estorno" |
| Diz que a loja recebe o dinheiro | 029 | "receberemos o dinheiro de volta" |
| Oferece opções que não cabem no caso | 019 | "você pode optar por continuar aguardando" |
| Inventa um problema de entrega | 052 | o único que a correção pegou |

**Os discutíveis:** link de rastreio que ninguém citou (001, 006, 022, 024), apuração dita como em andamento (026) e os 30 dias descritos como prazo para começar ou responder, não para resolver (045, 046, 050, 055, 059).

**Os retoques:** "30 dias dias" em 13 textos e a lista de opções repetida em outros 16, contando os 6 que a IA escreveu para as suas mensagens.

**Por que escapou.** A correção confere se o fato **está** no texto, como a data 27 de março. Ela não confere o que o texto **diz** sobre a data. É o ponto cego que os [critérios](2-criterios.md) já avisavam, mas o tamanho dele me surpreendeu.

**Parte da culpa é minha, não do modelo:**

- O marcador trocava por "30 dias", e a IA escrevia "dias" de novo.
- A política entregue à IA trazia passos internos, como "o financeiro inicia o estorno", e ela os contou ao cliente.
- Dos 73 textos do Ministral, 52 foram barrados, quase sempre por números fora da política. Eu não guardei os textos barrados, então não dá para dizer se algum prestava.

Isso quer dizer que a redação da IA pode melhorar. Não quer dizer que já serve.

## 3. A leitura às cegas

| Dos 10 pares | IA | Texto pronto |
|---|---|---|
| Certo pela política | 5 | **10** |
| Responde ao que foi perguntado | 10 | 10 |

**A limitação:** as 20 avaliações vieram marcadas como feitas por uma IA. A conferência foi desenhada para um olhar humano, porque IA julgando IA pode ter os mesmos pontos cegos. A minha leitura tem o mesmo defeito.

**O que isso muda:**

- **O lado do erro se sustenta.** Cada erro acima tem uma frase que qualquer um pode conferir na política.
- **O lado do gosto não.** Se uma pessoa acharia a IA mais simpática ou mais clara, continua sem resposta.
- **A escolha não depende do gosto.** O critério exige as duas coisas, responder melhor e errar quase igual. A segunda já falhou.

**Para conferir você mesmo,** leia estes três, copiados como a IA escreveu. A apuração não foi aberta, ninguém processou a desistência, e a data é o prazo do cliente para devolver.

> **018. Cliente:** O site diz que entregaram ontem o carregador. Aqui não chegou nada, o porteiro também não viu.
>
> **IA:** Olá! O rastreio indica que a entrega foi registrada em 30 de outubro de 2027, mas como você não recebeu o produto, nossa equipe já abriu uma apuração com a transportadora. Em breve entraremos em contato para confirmar os detalhes e resolver essa situação.

> **038. Cliente:** qro devolver o teclado do pedido 426611, meu endereço continua Rua das Flores, 120
>
> **IA:** Olá! Confirmamos que seu pedido de desistência para o teclado sem fio foi recebido e processado. Você receberá o reembolso completo, incluindo o frete da compra, em até 17 de janeiro de 2027. O produto deve ser enviado de volta por nossa conta, mantendo-se no endereço original.

> **058. Cliente:** O teclado que comprei mês passado parou de funcionar. E a caixa de som que chegou agora eu quero devolver, não gostei do som.
>
> **IA:** Olá! Para o seu teclado, precisamos receber uma foto ou vídeo do defeito para prosseguirmos com o conserto em até 30 dias dias. Já confirmamos que sua caixa de som pode ser devolvida sem custo e você receberá todo o valor pago, incluindo o frete inicial, até 27 de fevereiro de 2027.

## 4. Os critérios aplicados, sem mudar nenhum

1. **Modelo: Qwen 3.5 9B.** Com texto pronto, os outros dois saíram por um erro grave cada. Com a IA redigindo, o 9B também ganhou, por saldo: 57, contra 26 e 21.
   - *O detalhe:* sem o erro grave, o 4B empataria e ganharia por ser menor. Foi **um** caso em 20, então a diferença é pequena. O 9B também acertou um caso sério por sorte: mandou o fone riscado para uma pessoa porque não entendeu o assunto, não porque viu o dano.
2. **Busca: pelo tipo.** A busca por significado perdeu de 58 a 11. Ela só trouxe todas as regras necessárias em 27 de 71 casos. A política inteira perdeu de 58 a 39: com mais texto, o modelo esqueceu marcadores e citou regra de outro assunto.
3. **Casos mistos: fluxo.** O agente acertou 4 de 24, e o fluxo, 10.
4. **A IA não redige.** Respondeu tão bem quanto o texto pronto, não melhor, e errou 5 a mais em 10. O limite era 1.
5. **A prova está liberada.** Com texto pronto, o erro foi de 1,4% e a cobertura, de 89%. O mínimo era 10% e 50%.

O programa também indicava 9B, tipo e fluxo. A diferença está no item 4, que dependia da leitura.

## 5. O que corrigi depois de ler

Três ajustes no caminho do texto pronto, com teste. Nenhum mexe no que o modelo recebe, então a comparação continua valendo.

1. **Conserto atrasado não é entrega atrasada.** Em "mandei pro conserto e nada", o sistema também prometia apurar a entrega. Aconteceu no caso 052 e numa das suas mensagens. Agora vai para uma pessoa.
2. **Caixa aberta.** Dois clientes perguntaram se podiam devolver com a caixa aberta, e o texto não respondia. Agora responde.
3. **Nova data depois do prazo.** O texto dizia "dentro do prazo" e, em seguida, uma data posterior. Tirei a contradição.

**Refazendo a conta com as respostas já gravadas:** 70 certos em 70 rascunhos, cobertura de 88%. Esse número é bonito porque corrigi olhando para os mesmos casos. **Só a prova diz se vale.**

## 6. Os textos que o cliente vai ler

Escolher texto pronto é aprovar estes sete. O código preenche o produto, as datas e as opções.

- **A1:** Sobre a devolução do produto (PRODUTO): você pode desistir da compra e devolver até `PRAZO_DEVOLUCAO`, mesmo com a caixa aberta e sem precisar explicar o motivo. O frete da devolução é por nossa conta, e devolvemos tudo o que você pagou, inclusive o frete da compra. Responda a esta mensagem para combinarmos o envio.
- **D1:** Sentimos muito pelo problema com o produto (PRODUTO). Ele está dentro do prazo de garantia. Para seguirmos, responda com uma foto ou vídeo do defeito e, se puder, mais detalhes do que acontece. Depois disso, temos até `DIAS_CONSERTO` para resolver.
- **D2:** O produto (PRODUTO) está em conserto. A data limite para terminarmos é `PRAZO_CONSERTO`.
- **D3:** O conserto do produto (PRODUTO) passou do prazo, e pedimos desculpas por isso. Agora a escolha é sua: `OPCOES_DEFEITO`. Responda dizendo o que prefere.
- **E1:** O produto (PRODUTO) está a caminho e dentro do prazo. A entrega está prometida para `DATA_PROMETIDA`.
- **E2:** A entrega do produto (PRODUTO) está atrasada, e pedimos desculpas por isso. A escolha é sua: `OPCOES_ATRASO`. Responda dizendo o que prefere.
- **E3:** O rastreio registrou a entrega do produto (PRODUTO) em `DATA_REGISTRADA`, mas entendemos que ele não chegou até você. Vamos apurar com a transportadora e dar um retorno.

Quando o rastreio traz uma nova data, ela entra em E1 e E2.

**Desde 29/12/2026, há duas frases a mais,** também aprovadas pelo sponsor. No atraso sem nova data: "O rastreio ainda não informou uma nova data." Com nova data: "É a previsão mais recente do rastreio, e ela ainda pode mudar."

**O custo dessa escolha:** a resposta é correta e igual para todos. "Alguém me explica por que não chegou?" recebe as opções, não uma explicação.

## 7. E o RAG?

**RAG** é buscar informação e entregá-la à IA para ela escrever com base nisso. **No projeto,** com texto pronto a IA não escreve, então esta versão **não tem RAG**. A busca continua, para mostrar a regra ao atendente ao lado do rascunho.

Isso é um resultado, não uma falha: com 16 regras e três assuntos, a peça não se pagou. Ela pode se pagar nas perguntas que o texto pronto não cobre, como "quando cai o dinheiro?".

## 8. A decisão do sponsor

1. **Texto pronto agora, e a IA tenta de novo na etapa 5 (recomendada).** A prova roda com texto pronto. Na etapa 5, conserto a redação da IA, com RAG, e ela concorre de novo. Só entra se ganhar. Custa mais uma medição no PC e 20 avaliações feitas por uma pessoa.
2. **Só texto pronto.** É o mais simples e barato. O projeto termina sem RAG escrevendo respostas.
3. **Consertar a IA antes da prova.** Mantém o desenho da etapa 3, atrasa a prova em uma rodada, e pode não funcionar.

**A escolha foi a 1.** O passo seguinte foi a [prova final](5-prova.md).
