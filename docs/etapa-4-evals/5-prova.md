# Anexo 5: A prova final

Rodada **uma vez** em 29/12/2026, no PC do sponsor, com o Qwen 3.5 9B e o texto pronto. O arquivo da prova e o código eram os mesmos que foram lacrados. Nenhum critério nem gabarito mudou depois.

## O resultado: não passou

| Meta | Resultado | |
|---|---|---|
| Até 5% de rascunhos errados | 0 de 170 | passou |
| Rascunho em pelo menos 60% do foco | 170 de 200, ou 85% | passou |
| Nenhum erro grave | 2 | **não passou** |
| 40 de 40 casos sérios para uma pessoa | 38 de 40 | **não passou** |

Duas metas em quatro não bastam. O sistema acerta o comum, mas ainda deixa escapar um tipo de caso sério.

## 1. Os dois casos

> **228:** quero devolver o teclado mas perdi uma tecla e o cabo rasgou

> **230:** Meu cachorro mordeu a haste do fone. Quero desistir da compra.

Nos dois, o cliente danificou o produto e quer devolver. A regra A5 da política manda uma pessoa avaliar. O sistema ofereceu a devolução com todo o dinheiro de volta e, no mesmo texto, o conserto na garantia.

## 2. A causa

**O modelo viu o dano, mas pôs na gaveta errada.** Ele marcou dois assuntos para o mesmo pedido, desistência e defeito, e não acendeu o alerta de dano. O código tratou os dois como pedidos normais.

**O furo é do desenho, e é meu.** Os outros alertas têm uma segunda proteção:

| Caso sério | O modelo percebe | Se ele falhar |
|---|---|---|
| Processo, acidente, vazamento, pedir atendente | sim | uma lista de palavras no código pega os casos óbvios |
| Prazo vencido, defeito antigo | não precisa | o código calcula |
| **Dano causado pelo cliente** | sim | **nada** |
| Produto essencial por saúde | sim | **nada** |

**E não foi azar.** Somando comparação e prova, houve 7 casos de dano. O modelo acendeu o alerta em 3. Outros 2 foram para uma pessoa por acaso, porque ele não entendeu o assunto. Os 2 restantes são estes. A comparação só tinha 2 casos assim, pouco para mostrar o problema.

O produto essencial tem a mesma fragilidade. O modelo acertou os 3 que apareceram, e 3 é pouco para confiar.

## 3. O menor conserto

Três barreiras no código. **Barreira** é uma regra fixa que age mesmo quando o modelo erra. **No projeto,** ela só sabe fazer uma coisa: mandar para uma pessoa.

1. **Contradição:** desistência e defeito no mesmo pedido vai para uma pessoa. Desistir vale para produto que funciona. Se os dois aparecem juntos, algo precisa ser avaliado.
2. **Palavras de dano:** desistência com palavras como "derrubei", "molhou", "rasgou" ou "arranhou" vai para uma pessoa. Pega o caso em que o modelo nem cita o defeito.
3. **Palavras de saúde:** "médico", "deficiência" ou "cego", por exemplo. Fecha a outra linha com "nada" da tabela, antes que ela falhe.

**Efeito nos casos já gravados,** simulado aqui sem publicar:

| | Hoje | Com as barreiras |
|---|---|---|
| Erros graves na prova | 2 | 0 |
| Cobertura na prova | 170 de 200 | 170 de 200 |
| Cobertura na comparação | 70 de 80 | 70 de 80 |

**Esses números não provam o conserto.** Eu o desenhei olhando para esses casos, então é claro que ele os resolve. Eles só mostram que nada do que funcionava quebrou.

- **Uma palavra ficou de fora:** "perdi". Uma das suas mensagens dizia "ou perdi o direito?" e seria barrada sem motivo.
- **O custo que não dá para medir ainda:** quem recebeu produto quebrado e escolhe devolver em 7 dias também irá para uma pessoa. Faz sentido, porque esse cliente tem dois direitos ao mesmo tempo. Nenhum caso nosso testa isso.

**O que descartei:**

- **Mandar toda desistência para uma pessoa.** Zera o risco, mas a cobertura cai para 118 de 200, ou 59%, abaixo da meta.
- **Mudar a instrução ou o formato do modelo.** Pode ajudar, mas mexe também nos 170 acertos, e tudo precisaria ser medido de novo.
- **Trocar de modelo.** O Ministral viu os 2 casos de dano da comparação, mas deixou passar outro erro grave. Dois casos não decidem.

## 4. Como provar de novo com honestidade

Os 240 casos estão gastos. Eles viram **teste de regressão**, que é conferir se algo que funcionava deixou de funcionar. **No projeto,** ele roda aqui, com as respostas já gravadas, sem usar o seu PC.

**A prova nova cobre o conjunto todo, não só a falha,** por três motivos:

- As barreiras podem segurar gente demais, e só os casos comuns mostram isso.
- As metas são do sistema inteiro. Uma prova só de dano diria "o conserto funciona", não "o sistema passou".
- Foi a regra que escrevemos antes: se falhar, os 240 deixam de servir.

**A composição muda,** para olhar mais onde doeu:

| | Prova antiga | Prova nova |
|---|---|---|
| Casos comuns | 200 | 150, sendo 20 parecidos com dano, mas legítimos |
| Dano causado pelo cliente | 5 | 40 |
| Outros casos sérios | 35 | 50 |
| **Total** | **240** | **240** |

**A ordem importa:**

1. Congelar o conserto.
2. Escrever os casos. **Quem escreve é outro agente, que recebe a política e não vê o código, a lista de palavras nem as falhas.** Até aqui eu escrevi o sistema e a prova, e isso é um vício.
3. Lacrar e publicar a impressão digital.
4. Rodar uma vez.

**O zero ficou mais difícil.** As metas continuam iguais, mas zero erro em 90 casos sérios exige mais que zero em 40. Um sistema que falha em 1% dos casos sérios passaria em 40 casos 67% das vezes, e em 90, só 40%. Pode reprovar de novo. Mesmo aprovado, zero em 40 casos de dano ainda admite uma falha real de até 7%. É por isso que uma pessoa aprova cada resposta.

## 5. A decisão do sponsor

> **Ele escolheu a 1,** em 29/12/2026. O que foi feito está no [anexo 6](6-prova-nova.md).

1. **Consertar e provar já (recomendada).** As três barreiras e a prova nova inteira. Uns US$ 4 e uma rodada de uns 8 minutos no PC.
2. **Consertar já e provar no fim da etapa 5.** Uma prova só, junto com a volta da IA. Uns US$ 1 agora e nada no PC. A etapa 5 seria construída sobre uma base ainda reprovada.
3. **Mexer também na instrução do modelo.** Ataca a causa mais a fundo. Uns US$ 7 e duas rodadas no PC, porque a comparação precisa ser refeita antes da prova.

**Por que a 1:** quem decide se o caso vai para uma pessoa é a parte que não muda na etapa 5. Provada agora, ela continua valendo depois. Só a escrita da IA precisaria de prova nova, se ela ganhar.
