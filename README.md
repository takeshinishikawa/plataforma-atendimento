# Plataforma de atendimento com IA

Projeto de aprendizado de FDE, de ponta a ponta: um sistema em que agentes de IA leem a reclamação do cliente, consultam a política da loja e escrevem um rascunho de resposta. **Uma pessoa sempre aprova antes de enviar.**

> **Tudo aqui é fictício.** A loja "Tomada Azul", as pessoas, as entrevistas e os números da loja foram inventados para estudo. O que vem de fonte real (leis, OWASP, preços, pesquisas) está com link.

**FDE** (Forward Deployed Engineer) é quem trabalha junto do cliente para colocar tecnologia em produção num problema real, da primeira conversa até o sistema no ar.

## Em que etapa estamos

1. **Descoberta:** concluída. O sponsor escolheu "acerto primeiro". [Ler o documento](docs/etapa-1-descoberta/README.md)
2. **Requisitos:** concluída. O sponsor escolheu cobertura de 6 em cada 10. [Ler o documento](docs/etapa-2-requisitos/README.md)
3. **Arquitetura e guardrails:** concluída. O sponsor escolheu começar com a busca simples. [Ler o documento](docs/etapa-3-arquitetura/README.md)
4. **Evals e escolha do modelo:** o Qwen 3.5 9B entende a mensagem, e um texto pronto responde. As três provas não passaram: as duas primeiras por 2 e 3 casos sérios, e a terceira pela cobertura e pelo teste na tela. [Ler o resultado da prova 3](docs/etapa-4-evals/9-resultado-prova-3.md) · [Ler a prova 3](docs/etapa-4-evals/8-terceira-prova.md) · [Ler a segunda prova](docs/etapa-4-evals/7-segunda-prova.md) · [Ler o conserto](docs/etapa-4-evals/6-prova-nova.md) · [Ler a prova](docs/etapa-4-evals/5-prova.md) · [Ler o resultado](docs/etapa-4-evals/4-resultado.md) · [Ler o documento](docs/etapa-4-evals/README.md)
5. **Agentes e RAG:** medida. A IA passou na régua por pouco, e o sponsor escolheu deixá-la fora da redação. O texto pronto ganhou duas frases. [Ler o resultado](docs/etapa-5-agentes-e-rag/1-resultado.md) · [Ler o documento](docs/etapa-5-agentes-e-rag/README.md)
6. **Aplicação:** telas prontas com dados inventados, falta o Salesforce. [Ler o documento](docs/etapa-6-aplicacao/README.md)
7. **Validação:** ainda não começou
8. **Entrega:** ainda não começou

**Próximo passo:** o sponsor refaz o teste na tela, pelo [roteiro do PC](docs/roteiro-do-pc.md), e decide a [regra para acidente](politica/proposta-acidente.md). As etapas 4, 5 e 6 ainda não estão aprovadas.

No fim de cada etapa o trabalho para, o sponsor lê o documento e decide se segue. As etapas 5 e 6 foram adiantadas a pedido dele, só no que não depende da prova.

## Já decidido

- Node com TypeScript.
- O agente só rascunha. Uma pessoa aprova.
- Modelo aberto e grátis, rodando numa placa de vídeo de 8 GB. Nenhum serviço pago.
- Salesforce é o primeiro sistema de chamados a ser conectado, atrás de um conector trocável.

## Como o repositório se organiza

- `docs/etapa-N-nome/`: o documento de cada etapa. O `README.md` da pasta é o texto principal; os outros são anexos.
- `docs/decisoes.md`: o que o sponsor decidiu, e quando.
- `politica/politica.json`: a política da loja, com cada prazo num campo só. O texto para leitura é gerado a partir dele.
- `config/limites.json`: limites internos, que não são promessa ao cliente.
- `src/`: o núcleo, que entende, decide e escreve. É o que a prova mede.
- `app/`: as telas, o banco e os conectores.
- `evals/`: os casos com gabarito, a correção e a comparação.
- `testes/`: testes automáticos. Rodam com `npm test`, depois de `npm.cmd ci`, sem placa de vídeo.
- `docs/roteiro-do-pc.md`: o que rodar no PC agora.
