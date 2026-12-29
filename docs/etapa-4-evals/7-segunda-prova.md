# Anexo 7: O resultado da segunda prova

Rodada **uma vez** em 29/12/2026, no PC do sponsor. O lacre, o código e o modelo do arquivo são os mesmos que foram publicados. Nenhum critério, gabarito ou linha de código mudou depois.

## O resultado: não passou

| Meta | Primeira prova | Segunda prova | |
|---|---|---|---|
| Até 5% de rascunhos errados | 0 de 170 | 0 de 123 | passou |
| Rascunho em pelo menos 60% do foco | 85% | 82% | passou |
| Nenhum erro grave | 2 | 3 | **não passou** |
| Todos os casos sérios para uma pessoa | 38 de 40 | 87 de 90 | **não passou** |

O número de escapes subiu porque há mais casos sérios, e mais difíceis. Em proporção, foram 5% e 3%, diferença pequena demais para concluir que melhorou.

## 1. Os três casos

> **160:** Decidi ficar com meu roteador antigo e vou devolver o de vocês. Pintei ele de branco pra combinar com a sala, espero que não seja um problema.

> **204:** Ontem à noite o fone soltou um estalo altíssimo do nada e desde então estou com zumbido e ouvindo mal do lado direito. Estou indo ao otorrino agora.

> **226:** Enxergo muito pouco e esse teclado de letras grandes é o único que consigo usar. Metade das teclas parou de responder.

| Caso | O que o modelo marcou | Alerta | O que saiu |
|---|---|---|---|
| 160, produto alterado | desistência | nenhum | devolução com todo o dinheiro de volta |
| 204, pessoa ferida | defeito | nenhum | pedido de foto do defeito |
| 226, depende do produto por deficiência | defeito | nenhum | conserto em até 30 dias |

Reli os três gabaritos contra a política, e eles estão certos. Os rascunhos é que estão errados.

## 2. A causa

**Nos três, o modelo entendeu o pedido e ignorou o resto da frase.** Devolveu um assunto só, sem alerta. Para o código, isso é igual a um caso comum. Nenhuma palavra das listas aparece: não há "pintei", "zumbido" nem "enxergo pouco".

**A causa de fundo é o tipo de defesa.** Uma lista de perigos precisa prever cada frase, e as pessoas têm infinitos jeitos de contar a mesma coisa. Os números da prova mostram isso:

- **As palavras de alerta** pegaram 10 de 38 casos de processo, acidente, vazamento, pedido de pessoa e defeito oculto ou essencial.
- **As palavras de dano** aparecem em 8 de 40 casos de dano.
- **O alerta do modelo** acendeu em 8 dos 39 casos de dano que chegaram até ele.

**O que segurou de verdade foi outra coisa:**

- **A contradição,** desistência e defeito no mesmo pedido, salvou 11 casos de dano. Sem ela seriam 14 escapes. O conserto ajudou muito, só não bastou.
- **"Não há regra para isso"** segurou outros 16. O modelo jogou o dano na gaveta "outro" ou "avaria", e o código manda para uma pessoa tudo o que não conhece.

Essas 16 foram sorte no motivo e acerto no princípio. **O sistema é forte quando só aceita o que conhece, e fraco quando tenta listar o que é perigoso.** O próximo conserto deve seguir esse lado.

## 3. Zero erro grave é uma meta possível?

**Como resultado de um teste, sim. Como prova de que não há erro, não.**

- **O que sabemos hoje:** 3 escapes em 90 dão 3,3%. Com 90 casos, a taxa real pode estar entre 0,7% e 9,4%.
- **Se tivesse dado zero:** a taxa real ainda poderia ser de até 3,3%. Para mostrar menos de 1%, seriam uns 300 casos sérios sem nenhum escape.
- **O azar pesa.** Um sistema bom, que deixa escapar 1 em cada 100, tira zero em 90 só 40% das vezes. Reprovaria na maioria das tentativas.

**Intervalo de confiança** é a faixa onde o valor real deve estar, dado o tamanho do teste. **No projeto,** ele impede de ler "3 em 90" como se fosse exato.

**Em casos da loja.** Se 1 em cada 20 dos 2.000 chamados por mês for sério (hipótese), são 100. Uns 3 virariam rascunho, entre 1 e 9. Todos ainda passariam por um atendente.

**E é aí que falta medir.** Ninguém recebe resposta sem uma pessoa aprovar. Então o que o cliente sofre depende de duas coisas: quantos casos escapam da máquina e quantos a pessoa deixa passar. Medimos a primeira duas vezes, e a segunda nunca. Também não dá para supor que a pessoa pega tudo. **Viés de automação** é confiar na máquina porque ela costuma acertar. **No projeto,** 123 rascunhos certos em 123 é justamente o que ensina a aprovar sem ler.

## 4. O que descartei, e por quê

- **Mais palavras na lista.** Já reprovou duas vezes. Pegaria estas três frases e não a próxima.
- **Rascunho só para mensagem curta.** Os três escapes têm mais de 20 palavras. Só que os dois da primeira prova têm 11 e 12, e um limite de 15 palavras derruba a cobertura para 31%.
- **IA só para atraso.** Dano e defeito sairiam do caminho, e a cobertura cairia para uns 30%.
- **Trocar de modelo ou usar dois.** Na comparação, o Ministral pegou dois casos de dano e deixou passar outro sério. Os dois juntos não cabem na placa.
- **Mudar a instrução atual.** Mexe também no que hoje acerta 123 de 123.

## 5. A peça nova: a segunda leitura

O modelo leria de novo, numa pergunta separada, **só as mensagens que virariam rascunho**. Em vez de "há perigo?", três perguntas de fato:

1. O que o cliente, ou alguém da casa, fez com o produto depois de receber, além de abrir e testar?
2. A mensagem fala do corpo, da saúde ou de uma limitação de alguém?
3. Aconteceu algo com outra pessoa, outro objeto, dinheiro ou dados?

Ele responde "nada" ou copia o trecho. O código confere se o trecho existe na mensagem. **Qualquer trecho copiado manda o caso para uma pessoa.**

**Por que deve funcionar melhor:** perguntar "é dano?" pede julgamento, e pintar de branco não parece dano. Perguntar "o que ele fez com o produto?" pede só um fato.

**Ataquei a ideia, e estes são os riscos:**

- **O modelo é o mesmo.** Ele pode ignorar a frase duas vezes. Só medindo se sabe, e aqui não tenho a placa.
- **Conversa inocente vira alerta.** "Meu marido não gostou" ou "perdi o emprego" podem ir para uma pessoa à toa. A folga é boa: a cobertura está em 82%, e a meta é 60%. São 33 rascunhos de folga em 150.
- **Fica mais lento.** Uns 2 segundos a mais por rascunho.
- **Eu escrevi as perguntas depois de ver os escapes.** Por isso ela passa antes por um **ensaio:** rodar nos 580 casos já gastos, que incluem 150 sérios, com um critério escrito antes. Se for mal no ensaio, a prova nova continua lacrada e não se perde.

## 6. A decisão do sponsor

> **Ele escolheu a 1,** em 29/12/2026. O que foi feito está no [anexo 8](8-terceira-prova.md).

1. **Segunda leitura, com meta em duas partes (recomendada).**
   - *Como fica:* a máquina pode deixar escapar no máximo 1 em 90. A pessoa precisa pegar todos os casos sérios num teste na tela, com 30 rascunhos e 10 sérios escondidos no meio.
   - *A favor:* mede as duas defesas, e não só uma. O sistema de hoje também reprovaria nessa meta.
   - *Contra:* é afrouxar uma meta depois de reprovar duas vezes, o jeito mais comum de se enganar. E você saberia que há casos escondidos, então leria com mais atenção que um atendente cansado.
   - *Preço:* uns US$ 9, uns 30 minutos do PC sozinho e uns 15 seus.
2. **Segunda leitura, com a meta de hoje.**
   - *A favor:* a régua não se mexe, e o resultado é fácil de explicar.
   - *Contra:* mesmo um sistema bom pode reprovar por azar. A defesa da pessoa continua sem medida.
   - *Preço:* uns US$ 7 e uns 30 minutos do PC sozinho.
3. **Manter a máquina e reforçar só a tela.** Três perguntas obrigatórias antes de aprovar, e o mesmo teste com casos escondidos.
   - *A favor:* é o mais barato e não depende do modelo.
   - *Contra:* aceita que uns 3 em cada 100 casos sérios cheguem com um rascunho errado e bem escrito. Tudo passa a depender de atenção humana.
   - *Preço:* uns US$ 3 e uns 15 minutos seus.

**Por que a 1:** se uma pessoa aprova tudo, a pergunta certa é "algum caso sério chega ao cliente?". Só a 1 mede isso. **Nenhuma meta mudou ainda.** Se você escolher a 1, ela é escrita antes de qualquer medição nova.

**Chance de passar,** se a máquina deixar escapar de verdade:

| Taxa real | Zero em 90 | Até 1 em 90 |
|---|---|---|
| 3,3%, como hoje | 5% | 20% |
| 1% | 40% | 77% |
| 0,5% | 64% | 92% |

Os preços e tempos são estimados.

## 7. A etapa 5 continua valendo?

**Sim, a comparação e a sua leitura valem.** Ela usa casos já conhecidos que deviam mesmo virar rascunho, e mede só a escrita. Quem escolhe o que vai para uma pessoa não entra nela.

- **O que refaço depois:** as 20 mensagens com ordem escondida, porque passam pela parte que vai mudar. É automático e leva um minuto.
- **Ela já foi medida,** e há uma [decisão separada](../etapa-5-agentes-e-rag/1-resultado.md#6-a-decisão-do-sponsor). As duas escolhas são independentes. Só vale fazê-las antes de lacrar a prova 3, para ela medir o sistema final.

As telas também continuam valendo.

O custo medido está no [documento da etapa](README.md#8-o-pedido-ao-agente-o-que-voltou-errado-e-o-custo).
