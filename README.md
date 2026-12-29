# Plataforma de atendimento com IA

Projeto de aprendizado de FDE, de ponta a ponta: um sistema em que agentes de IA leem a reclamação do cliente, consultam a política da loja e escrevem um rascunho de resposta. **Uma pessoa sempre aprova antes de enviar.**

> **Tudo aqui é fictício.** A loja "Tomada Azul", as pessoas, as entrevistas e os números da loja foram inventados para estudo. O que vem de fonte real (leis, OWASP, preços, pesquisas) está com link.

**FDE** (Forward Deployed Engineer) é quem trabalha junto do cliente para colocar tecnologia em produção num problema real, da primeira conversa até o sistema no ar.

## Em que etapa estamos

1. **Descoberta:** concluída. O sponsor escolheu "acerto primeiro". [Ler o documento](docs/etapa-1-descoberta/README.md)
2. **Requisitos:** concluída. O sponsor escolheu cobertura de 6 em cada 10. [Ler o documento](docs/etapa-2-requisitos/README.md)
3. **Arquitetura e guardrails:** concluída. O sponsor escolheu começar com a busca simples. [Ler o documento](docs/etapa-3-arquitetura/README.md)
4. **Evals e escolha do modelo:** o Qwen 3.5 9B entende a mensagem, e um texto pronto responde. A prova final não passou, por 2 casos sérios, e o sponsor vai escolher o conserto. [Ler a prova](docs/etapa-4-evals/5-prova.md) · [Ler o resultado](docs/etapa-4-evals/4-resultado.md) · [Ler o documento](docs/etapa-4-evals/README.md)
5. **Agentes e RAG:** ainda não começou
6. **Aplicação:** ainda não começou
7. **Validação:** ainda não começou
8. **Entrega:** ainda não começou

No fim de cada etapa o trabalho para, o sponsor lê o documento e decide se segue.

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
- `src/`: o protótipo mínimo, usado para medir. As telas e o banco vêm nas próximas etapas.
- `evals/`: os casos com gabarito, a correção e a comparação.
- `testes/`: testes automáticos. Rodam com `npm test`, sem placa de vídeo.
