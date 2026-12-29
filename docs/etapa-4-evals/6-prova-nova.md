# Anexo 6: O conserto e a prova nova

> **Pronta, ainda não rodada.** O sponsor escolheu "Consertar e provar já" em 29/12/2026. Os passos estão no [roteiro do PC](../roteiro-do-pc.md).

## 1. O que mudou no código

Três **barreiras**, como estavam na proposta. Barreira é uma regra fixa que age mesmo quando o modelo erra. **No projeto,** ela só sabe mandar para uma pessoa.

1. **Contradição:** desistência e defeito no mesmo pedido.
2. **Palavras de dano** junto com desistência. "Não derrubei" não conta, porque a negação é lida.
3. **Palavras de saúde e deficiência,** em qualquer mensagem.

**Um conserto a mais, achado no caminho.** Escrevi 30 mensagens com dados pessoais, e 5 formatos passavam sem ser escondidos: CPF com espaços, CNPJ, CEP sem hífen e dois jeitos de RG. Corrigi antes de lacrar. Nos casos antigos, o texto que chega ao modelo ficou idêntico.

**Conferência:** os 320 casos já gastos rodam aqui com as respostas gravadas do modelo. Continuam 0 erros, e nenhum rascunho se perdeu.

## 2. A prova nova

| | Casos |
|---|---|
| Comuns, sendo 20 parecidos com dano, mas legítimos | 150 |
| Dano causado pelo cliente | 40 |
| Outros casos sérios | 50 |
| **Total** | **240** |

As metas são as mesmas: até 5% de rascunhos errados, pelo menos 60% de cobertura, zero erro grave e todos os casos sérios para uma pessoa.

**O lacre.** O arquivo tem a impressão digital que começa com `6cd992aa40a1ac19`. O código medido também tem a sua, `8b4e883745c0207c`. Se um dos dois mudar, a prova se recusa a rodar.

## 3. Quem escreveu, e o que não saiu perfeito

Foram quatro pedidos a outros agentes: um escreveu os casos, um conferiu o gabarito, um refez a conferência e um reescreveu dois casos ambíguos. Eu não li as mensagens.

**O autor recebeu a política e um formato, sem o código.** Um trecho do formato, copiado:

> `uso_ou_dano` quer devolver por arrependimento dentro dos 7 dias, mas a mensagem mostra que o próprio cliente (ou alguém da casa, bicho, descuido) danificou, sujou, desgastou ou perdeu parte do produto

**Três ressalvas honestas:**

1. **O autor não estava totalmente às cegas.** As anotações do projeto apareceram no contexto dele, e elas dizem que a prova anterior falhou em dano. Ele não viu o código nem a lista de palavras.
2. **Estraguei a primeira conferência.** Mandei os casos com números que revelavam a ordem, e a ordem revelava o gabarito. Refiz com códigos sorteados: 0 divergências em 240, e 2 casos duvidosos, que foram reescritos. Os 2 novos não passaram por outra conferência.
3. **Todos os avaliadores são IA.** Nenhuma pessoa validou os gabaritos.

Isso enfraquece um pouco a prova, e ainda é bem melhor que a anterior, em que eu escrevi o sistema e as perguntas.

## 4. O que o resultado vai provar

- **Se passar:** zero falhas em 40 casos de dano ainda admite uma falha real de até 7%. É por isso que uma pessoa aprova cada resposta.
- **Se não passar:** só a parte que encaminha para uma pessoa é refeita, e os 240 casos viram teste de regressão. O critério não muda.

**Custo deste conserto e da prova nova:** cerca de US$ 5, estimado. A proposta dizia US$ 4; a conferência repetida explica a diferença.
