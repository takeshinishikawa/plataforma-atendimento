# Anexo 1: Tecnologias

Versão e licença das bibliotecas conferidas no registro oficial do npm em 27/12/2026. As demais têm link, menos as licenças do Node (MIT) e do SQLite (domínio público), que são de conhecimento geral e não foram reabertas.

## Escolhas

**Node 26 (26.15.1).** [Versão de longo suporte](https://nodejs.org/en/about/previous-releases). Roda TypeScript direto, sem etapa de montagem.
- *Descartado:* Node 24, também suportado, mas com vida mais curta pela frente.

**TypeScript 7.1.2,** Apache 2.0. Aponta erro de tipo antes de rodar.
- *Descartado:* JavaScript puro. Num sistema de prazos, trocar texto por data passaria sem aviso.

**Hono 4.13.28,** MIT, com `@hono/node-server` 2.2.0, MIT. Cuida das rotas e monta as páginas no servidor.
- *Descartado:* Next.js, grande demais para três telas. Fastify, bom, mas pediria outra peça para as páginas. Hono 5, lançado em 8/12/2026, novo demais.
- *Testado:* o texto inserido na página sai neutralizado, então um código escondido no rascunho não executa.

**Zod 4.6.7,** MIT. Confere se a resposta do modelo tem o formato combinado.
- *Descartado:* conferir à mão, que é onde se esquece um campo.

**SQLite com better-sqlite3 13.2.0,** MIT. O banco é um arquivo.
- *Descartado:* o banco que já vem no Node, ainda [candidato a versão final](https://nodejs.org/api/sqlite.html). PostgreSQL, que seria mais um serviço para o TI cuidar.
- *Testado:* com um campo faltando, ele dá erro em vez de gravar vazio. O pacote já traz o arquivo pronto para Windows, sem precisar de compilador.

**Ollama,** [MIT](https://github.com/ollama/ollama?tab=MIT-1-ov-file). Roda o modelo na placa.
- *Descartado:* serviço pago na nuvem, pelo custo e pelos dados.
- *Ajustes:* [desligar os recursos de nuvem](https://docs.ollama.com/faq) e aumentar o contexto, que vem em 4.096 tokens.

**Token** é um pedaço de palavra, a unidade que o modelo lê. **No projeto,** 4.096 é pouco para somar instruções, mensagem, pedido e regras com folga.

**Testes com o que vem no Node.** *Descartado:* Vitest, ótimo, mas dispensável aqui.

**Biblioteca de agentes:** nenhuma. *Descartado:* LangChain e LangGraph, ambas MIT. O laço do nosso agente tem quatro ferramentas e três limites.

**Conector do Salesforce:** decide-se na etapa 6, entre a biblioteca `jsforce` (3.13.4, MIT) e chamadas diretas.

## Os modelos que vão competir

| Modelo | Tamanho | Por que está aqui |
|---|---|---|
| [Ministral 3 8B](https://ollama.com/library/ministral-3:8b) | 6,0 GB | Lista português entre os idiomas |
| [Qwen 3.5 9B](https://ollama.com/library/qwen3.5:9b) | 6,6 a 7,6 GB | O maior que talvez caiba |
| [Qwen 3.5 4B](https://ollama.com/library/qwen3.5) | 3,3 a 4,0 GB | Cabe com folga |

- **Licença:** Apache 2.0 nas páginas do Ministral e do Qwen 9B. A do 4B não aparece na página; uma [lista de terceiros](https://cohorte.co/blog/ollama-models-list) indica Apache 2.0 para a família. Conferir antes de baixar.
- **Memória:** o tamanho é o do arquivo. Rodando, o modelo pede mais, conforme o contexto. Só o teste na placa responde.
- **Reserva:** [Gemma 4 E4B](https://ollama.com/library/gemma4:e4b), Apache 2.0, entre 6,6 e 9,5 GB conforme a versão.

**Para o experimento de busca por significado:** um modelo de embeddings pequeno, a escolher na etapa 4. Ele pode rodar no processador, sem disputar a placa.

## Como um conector fica trocável

1. O núcleo define uma lista de operações, sem citar marca nenhuma.
2. Cada conector cumpre essa lista.
3. Uma configuração diz qual usar.
4. Os mesmos testes rodam em todos.

| Conector | Operações |
|---|---|
| Chamados | trazer novos, ler, gravar nota, enviar, mudar situação |
| Pedidos | listar pedidos do cliente, ver pedido e rastreio |
| Modelo | responder em formato fixo, dizer versão |

**Limite honesto:** trocar de modelo muda só a configuração, mas a qualidade precisa ser medida de novo. Peça trocável não quer dizer resultado igual.
