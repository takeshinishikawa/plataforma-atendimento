# Decisões do sponsor

Registro curto do que foi decidido, quando e o que isso trava. O sponsor é o dono deste repositório.

- **27/12/2026, meta principal:** "Acerto primeiro". O erro vale mais que a velocidade em qualquer conflito.
- **27/12/2026, cobertura:** "6 em cada 10". A IA precisa rascunhar pelo menos 6 de cada 10 chamados de atraso, troca e defeito.
- **27/12/2026, requisitos e política:** aprovados junto com a cobertura, para uso no projeto. A política passou de rascunho a versão 1.

- **27/12/2026, busca na política:** começar simples, pelo tipo do chamado, e comparar na etapa 4. A busca por significado só entra se acertar mais no teste. No empate, fica a simples. Isso também aprovou o desenho e os requisitos revisados.
- **27/12/2026, onde ficam os prazos:** o sponsor perguntou, e o desenho não respondia. Cada prazo virou um campo único na regra da política.
- **28/12/2026, quem escreve a resposta:** "Texto pronto, IA depois". O Qwen 3.5 9B entende a mensagem, e o código responde com um dos [sete textos](etapa-4-evals/4-resultado.md#6-os-textos-que-o-cliente-vai-ler), aprovados junto com a escolha. A prova final roda com esse caminho.
- **28/12/2026, volta da IA:** na etapa 5, a redação da IA é consertada, com RAG, e concorre de novo. Vale o mesmo critério: responder melhor que o texto pronto, com no máximo 1 erro a mais em 10. A leitura às cegas será feita por uma pessoa. No empate, fica o texto pronto.
- **29/12/2026, resultado da prova (não é uma decisão):** reprovada. Nenhum critério mudou. As opções estão no [anexo da prova](etapa-4-evals/5-prova.md#5-a-decisão-do-sponsor).
- **29/12/2026, conserto:** "Consertar e provar já". Três barreiras no código e uma [prova nova](etapa-4-evals/6-prova-nova.md), com as mesmas metas.
- **29/12/2026, adiantar trabalho:** o sponsor pediu para seguir com o que não depende do PC. Entram a etapa 5 e as telas da etapa 6. Nenhuma etapa fica aprovada por isso.
- **29/12/2026, resultado da segunda prova (não é uma decisão):** reprovada, por 3 casos sérios em 90. Nenhum critério mudou. As [opções](etapa-4-evals/7-segunda-prova.md#6-a-decisão-do-sponsor) esperam o sponsor.
- **29/12/2026, resultado da etapa 5 (não é uma decisão):** com os votos do sponsor, a IA passou na régua, 2 a 0. Eu li 6 frases com problema e recomendo que ela fique fora. Votos e critério não mudaram. As [opções](etapa-5-agentes-e-rag/1-resultado.md#6-a-decisão-do-sponsor) esperam o sponsor.
- **29/12/2026, segundo conserto e meta nova:** "Sim, 1 e A". Segunda leitura do modelo. A máquina pode deixar escapar no máximo 1 caso sério em 90, e a pessoa precisa pegar 10 de 10 na tela. [Detalhes](etapa-4-evals/8-terceira-prova.md)
- **29/12/2026, a IA na redação:** fica fora, na mesma escolha. O texto pronto ganha duas frases sobre a data. A régua dava a vaga à IA, e o sponsor decidiu depois de ver as 6 frases em discussão.
- **29/12/2026, jeito de trabalhar:** o sponsor adotou quatro mudanças. Ver o produto antes de medir mais, conversar com uma pessoa real que atende clientes, receber as opções sem a minha preferida e ensaiar com tantos casos sérios quanto a prova.
- **29/12/2026, resultado da prova 3 (não é uma decisão):** não passou. Cobertura de 54,7%, para uma meta de 60%, e 4 de 10 casos sérios pegos na tela. Nenhum critério mudou. Os [caminhos](etapa-4-evals/9-resultado-prova-3.md#6-a-decisão) esperam o sponsor.
- **29/12/2026, conserto depois da prova 3:** "Siga com os fixes". Entendido como o caminho 1: só a tela e um novo teste, com a mesma meta. A cobertura fica registrada como meta não cumprida. A segunda leitura e a prova 4 ficam de fora.
- **29/12/2026, regra para acidente (não é uma decisão):** há uma [proposta](../politica/proposta-acidente.md), que não está em vigor.

**Escolha minha que o sponsor ainda pode vetar:**

- **Mudar o texto de uma regra** manda os casos dela para uma pessoa, até a resposta pronta ser revista. [Motivo](etapa-6-aplicacao/README.md#3-como-foi-decidido)

**O aval do jurídico é fictício.** Nenhum advogado leu a política. Numa empresa real, ela não poderia ser publicada assim.
