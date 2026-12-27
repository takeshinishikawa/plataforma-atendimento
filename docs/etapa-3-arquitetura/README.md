# Etapa 3: Arquitetura e guardrails

> A loja, as pessoas e os números dela são **inventados**. O que é real tem link.

Leitura: uns 15 minutos. Quem escreve é o agente de IA que fez a etapa; quem decide é o sponsor.
Anexos: [tecnologias](1-tecnologias.md) · [guardrails](2-guardrails.md) · [requisitos revisados](3-requisitos-revisados.md) · [respostas das perguntas](4-respostas.md)

> **Decidido em 27/12/2026:** busca simples, comparando com as outras na etapa 4. O sponsor também achou um furo: o desenho não dizia onde os prazos ficam. A seção 6 foi completada, e os requisitos passaram de 21 para 22.

## Em 1 minuto

**Um programa só, um arquivo de banco e um modelo local.** Nada de microsserviços, fila separada ou banco vetorial.

- **O código decide, a IA redige.** Prazo, direito e valor saem de código. O modelo entende a mensagem e escreve o texto em volta.
- **A política inteira tem umas 320 palavras.** Um banco vetorial para isso seria enfeite. A busca começa simples e a etapa 4 compara.
- **O agente fica em teste.** Só lê, só nos casos mistos, com no máximo 6 passos. Se não ganhar do fluxo, sai.
- **Achei um furo nos requisitos:** ninguém conferia se quem escreve é o dono do pedido. Virou requisito novo.

## 1. O que foi feito

1. Registrei as decisões do sponsor em [decisões](../decisoes.md).
2. Li as páginas da OWASP que na etapa 1 só tinha visto pelo título.
3. Conferi versão e licença de cada tecnologia na fonte.
4. Desenhei o sistema e procurei onde ele quebra.
5. Questionei os 23 requisitos. Ficaram 22.

## 2. As partes

```mermaid
flowchart TD
  SF[Sistema de chamados: simulado ou Salesforce] <--> CC[Conector de chamados]
  ERP[Pedidos e rastreio: simulado] --> CP[Conector de pedidos]
  subgraph P[Um programa em Node]
    CC <--> N[Núcleo: fluxo, prazos, regras, conferência]
    CP --> N
    N <--> CM[Conector do modelo]
    T[Telas: atendente, política, painel] <--> N
    N <--> B[(Banco em um arquivo)]
  end
  CM <--> O[Ollama com o modelo, na placa de vídeo]
```

**Núcleo:** é o código com as regras do negócio. **No projeto,** ele não conhece Salesforce, banco nem modelo pelo nome; fala com cada um por um conector.

**Ollama:** é um programa grátis que roda modelos de IA no próprio computador. **No projeto,** é o único que usa a placa de vídeo, e só aceita conexão da própria máquina.

**Três peças trocáveis:** chamados, pedidos e modelo. O resto não precisa ser, e fingir que precisa só daria trabalho ao Renato.

## 3. O caminho de um chamado

```mermaid
flowchart TD
  A[Conector traz o caso] --> B[Código tira CPF, endereço e pagamento]
  B --> C[Modelo identifica assuntos e sinais de alerta]
  C --> D{Alerta, ou não entendeu?}
  D -- Sim --> Z[Pessoa responde, com o motivo na tela]
  D -- Não --> E[Código busca o pedido e confere o dono]
  E --> F{Achou, e é dele?}
  F -- Não --> Z
  F -- Sim --> G[Código calcula prazos e decide o que cabe]
  G --> H{A resposta seria não?}
  H -- Sim --> Z
  H -- Não --> I[Busca as regras da política]
  I --> J[Modelo redige com marcadores]
  J --> K[Código preenche datas e opções e confere tudo]
  K --> L{Passou?}
  L -- Não --> Z
  L -- Sim --> M[Atendente aprova, edita ou rejeita]
  M --> R[Conector envia o texto aprovado]
```

**O que são os marcadores.** O modelo não digita data nem valor. Ele escreve "você pode devolver até {{PRAZO}}", e o código troca pelo valor calculado. Assim, uma data inventada não tem como aparecer.

**Exemplo.** O cliente escreve: "chegou dia 4, não gostei, quero devolver".

1. O modelo responde: assunto "arrependimento", sem alerta.
2. O código acha a entrega em 4/1 e calcula o limite: 11/1. Cabe.
3. A busca traz A1 a A6.
4. O modelo redige, citando A1 e A3.
5. O código preenche "11 de janeiro" e confere.
6. A Júlia vê o texto, as regras e o pedido lado a lado, e aprova.

## 4. Quem faz o quê

| Tarefa | Quem | Limite |
|---|---|---|
| Tirar dados pessoais | Código | Antes de tudo |
| Identificar assunto | Modelo, 1 chamada | Resposta em formato fixo |
| Perceber alerta | Código e modelo | Basta um dos dois |
| Prazo e direito | Código | O modelo nem vê a conta |
| Achar a regra | Código | Só versão publicada |
| Redigir | Modelo, 1 chamada | Sem datas nem valores |
| Conferir | Código | Na dúvida, barra |
| Caso misto | Fluxo ou agente | Em teste na etapa 4 |
| Enviar | Pessoa | O código exige o nome |

**Saída estruturada:** é obrigar o modelo a responder num formato definido, com campos. **No projeto,** ele devolve "assuntos", "alertas" e "regras citadas" em campos separados, e o código lê sem adivinhar. O Ollama [aceita esse formato](https://docs.ollama.com/capabilities/structured-outputs).

## 5. Caso misto: fluxo contra agente

**Pelo fluxo:** o modelo separa a mensagem em até três assuntos, e cada um segue o caminho normal. No fim, um rascunho só.

**Pelo agente:** o modelo escolhe o próximo passo. Tem quatro ferramentas, todas de leitura:

1. Listar os pedidos **deste** cliente.
2. Ver um pedido e o rastreio.
3. Pedir ao código o prazo de um pedido.
4. Buscar regras da política.

**Ferramenta** é uma função que o modelo pode pedir para o código executar. **No projeto,** nenhuma recebe o nome ou o CPF do cliente. O código já sabe de quem é o caso, então o agente não consegue pedir dados de outra pessoa nem se for enganado.

**Limites:** 6 passos, 90 segundos, e para se repetir a mesma consulta. Estourou, vai para uma pessoa.

O texto do agente passa pela **mesma conferência** do fluxo. Trocar um pelo outro não afrouxa nada.

## 6. O RAG, sem enfeite

**Como guarda:** cada regra é uma linha no banco, com código, texto, tipo de chamado e versão da política.

**Como busca:** pelo tipo. Arrependimento traz A1 a A6; defeito, D1 a D6; atraso, E1 a E4.

**Como cita:** o rascunho guarda "A1, versão 1". Se a política mudar amanhã, ainda se sabe o que valia hoje.

**Por que não um banco vetorial.** Ele guarda textos como listas de números, os **embeddings**, para achar trechos de sentido parecido mesmo com palavras diferentes. Vale para milhares de páginas. Aqui são 16 regras e já sabemos o tipo.

**O que vamos comparar na etapa 4,** com os mesmos casos:

1. Regras pelo tipo.
2. A política inteira, já que é curta.
3. Busca por significado, com embeddings.

### Onde ficam os prazos

A pergunta foi do sponsor: se um prazo mudar, como garantir que nenhum trecho fique desatualizado?

**Cada prazo é um campo da própria regra, e só existe ali.** A regra A1 tem o campo "dias", com o valor 7. O cálculo, o texto da regra e a resposta ao cliente leem esse campo.

- **Quem edita:** a página da política, com aprovação de outra pessoa e versão nova.
- **Trava da lei:** o campo guarda o mínimo ou o máximo legal. O sistema recusa publicar A1 com 5 dias.
- **Trava do esquecimento:** o sistema recusa um número escrito à mão dentro do texto da regra.

**O que estava repetido.** Procurei outros casos e achei quatro:

1. O prazo da regra D1 aparecia de novo em D4. Agora D4 aponta para D1.
2. O prazo de D2 aparecia de novo em D3. Agora D3 cita a regra, não o número.
3. As opções do cliente em D3 e E2 iriam para o texto da regra e para as respostas. Viraram uma lista só.
4. Limites internos, como o alerta do terceiro dia e os 6 passos do agente, estavam só nos documentos. Foram para `config/limites.json`. Quem os muda é o TI, porque não são promessa ao cliente.

**E um pedido feito antes da mudança?** Vale o prazo melhor para o cliente: o do dia da compra ou o atual. Se a loja oferecia 15 dias e baixou para 7, quem comprou antes continua com 15. Se subiu de 7 para 15, quem comprou antes também ganha. É escolha da loja, apoiada na ideia de que a oferta vincula (CDC, art. 30), e um jurídico real precisaria confirmar.

A busca fica atrás de uma peça só. Uma empresa com 300 páginas de política troca a peça, não o sistema.

## 7. Quando algo falha

| O que falha | O que acontece |
|---|---|
| Salesforce fora do ar | Nada se perde: o conector retoma de onde parou |
| Pedidos fora do ar | Não há rascunho; a pessoa vê o motivo |
| Modelo travou ou demorou | Uma nova tentativa, depois pessoa |
| Rascunho não passou | Pessoa, com as regras encontradas na tela |
| Computador desligou | O caso volta do último passo gravado |
| O mesmo aviso chegou duas vezes | O segundo é ignorado |
| Cliente escreveu de novo | O rascunho antigo é anulado |
| Envio sem confirmação | Marca "incerto" e **não** reenvia sozinho |

As duas últimas são as mais fáceis de esquecer. Sem elas, o cliente receberia resposta para a mensagem antiga, ou a mesma resposta duas vezes.

## 8. O que é guardado, e por quanto tempo

- **Mensagem sem dados pessoais e rascunhos:** 6 meses depois de fechar o caso.
- **Registro da decisão** (tipo, regras, versão, modelo, tempos, quem aprovou), sem o texto: 2 anos.
- **Versões da política:** sempre.
- **Registros técnicos:** 30 dias, sem texto de cliente.
- **CPF, endereço e pagamento:** nunca. Continuam só no Salesforce.

Os 6 meses seguem como referência o prazo de histórico do [decreto do SAC](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13135.htm), que não obriga esta loja. Os outros prazos são hipóteses. Tudo depende do jurídico numa empresa real.

## 9. As tecnologias

| Peça | Escolha | Licença |
|---|---|---|
| Linguagem | Node 26 e TypeScript 7 | MIT, Apache 2.0 |
| Páginas e rotas | Hono 4 | MIT |
| Conferir formatos | Zod 4 | MIT |
| Banco | SQLite, com better-sqlite3 | Domínio público, MIT |
| Rodar o modelo | Ollama | MIT |
| Testes | O que já vem no Node | MIT |

São quatro bibliotecas de produção. Alternativas descartadas, versões exatas e motivos estão em [tecnologias](1-tecnologias.md).

**Três modelos vão competir na etapa 4:** Ministral 3 8B, Qwen 3.5 9B e Qwen 3.5 4B. Todos com licença Apache 2.0. O menor está ali como garantia, porque os outros dois ficam apertados em 8 GB.

## 10. Guardrails

Cada um tem ameaça, barreira e teste em [guardrails](2-guardrails.md). Os que sustentam o resto:

1. **Não existe função para o que é proibido.** O modelo não tem como enviar nem devolver dinheiro.
2. **O texto do cliente é dado.** Mesmo que a IA obedeça a uma ordem escondida, ela só produz um rascunho.
3. **Datas e valores vêm do código.**
4. **Aprovar vale para aquele texto exato.** Se uma letra mudar, a aprovação cai.
5. **Só o dono do pedido recebe dados dele.** É a barreira nova.

A OWASP afirma que [não há prevenção confiável](https://github.com/GenAI-Security-Project/GenAI-LLM-Top10/blob/main/2026/final/LLM01_PromptInjection.md) contra injeção de prompt hoje. Por isso o desenho não aposta em detectar o ataque. Aposta em o ataque não ter o que alcançar.

## 11. O que cada um da descoberta encontra aqui

- **Júlia, atendente:** uma tela com pedido, rastreio, regra e rascunho. Nos casos difíceis, o motivo de a IA ter desistido.
- **Renato, TI:** um programa, um arquivo de banco e uma cópia diária. Nenhuma porta aberta para a internet, porque o conector é que consulta o Salesforce.
- **Beatriz, jurídico:** dado pessoal retirado antes do modelo, nada sai da máquina, política com versão e dupla aprovação, prazos de guarda.
- **Marina, sponsor:** nenhuma promessa ou devolução sem uma pessoa.

## 12. O que mudou nos requisitos

Dos 23, ficaram 22. Os detalhes estão em [requisitos revisados](3-requisitos-revisados.md).

- **Saiu do nosso código:** confirmar o recebimento (RF02). O Salesforce [já faz isso](https://help.salesforce.com/s/articleView?language=en_US&id=creating_auto-response_rules.htm&type=5) para e-mail e formulário. No WhatsApp, falta verificar.
- **Juntou:** pedir uma pessoa (RF15) entrou nos motivos de encaminhamento (RF09).
- **Virou restrição:** custo zero (RQ5) limita as escolhas, não é algo que o sistema faz.
- **Entraram:** conferir o dono do pedido (RF16) e ter cada prazo num lugar só (RF17, pergunta do sponsor).
- **Encolheram:** alerta de prazo, teste da política e painel.

## 13. O que ficou de fora para manter simples

- **Microsserviços e fila própria:** são 95 casos por dia. O banco já guarda a ordem.
- **Biblioteca de agentes:** o laço do agente é pequeno, e escrevê-lo ensina mais. Uma biblioteca esconderia justo o que você quer aprender.
- **Vários agentes conversando:** nenhum caso da loja precisa disso.
- **Segunda IA revisando cada rascunho:** dobraria o tempo na placa. As regras em código pegam o que é verificável.
- **Ler fotos:** a pessoa vê a foto. Um anexo também pode esconder ordens.
- **Login da empresa:** aqui há usuários simples. Uma empresa real ligaria o próprio login.

**Quando este desenho deixa de servir:** com mais de um computador atendendo ao mesmo tempo, o SQLite precisa virar PostgreSQL. Com política de centenas de páginas, a busca por tipo precisa virar busca por significado.

## 14. O pedido ao agente, o que voltou errado e o custo

De novo um agente só. O trecho do pedido que definiu o conteúdo, copiado como foi escrito:

> O que a etapa 3 precisa responder: o desenho do sistema em partes, com o caminho de um chamado do início ao fim, inclusive quando algo falha; onde é código comum, onde é chamada de modelo e onde é agente, com as ferramentas e os limites de cada um; como o RAG guarda, busca e cita a política com versão; como o conector fica trocável; o que é guardado e por quanto tempo; as tecnologias escolhidas em Node com TypeScript, cada uma com a alternativa descartada, licença e versão conferidas na fonte, e que rodem no PC dele com 8 GB de placa; os guardrails, cada um ligado a uma ameaça e a um teste, aprofundando os itens da OWASP que na etapa 1 foram lidos só pelo título; e o questionamento dos 23 requisitos que você mesmo prometeu.
>
> Prefira o desenho mais simples que cumpra os requisitos e mostre o que ficou de fora por isso.

**Por que o pedido funciona:** cada guardrail precisa de uma ameaça e de um teste. Isso elimina proteção decorativa.

**O que voltou errado e a correção:**

1. **Banco vetorial por hábito.** O plano era incluir embeddings desde o início. Contei as palavras da política, e eram umas 320. Virou experimento.
2. **Versão nova demais.** Escolhi o Hono 5, que saiu há 19 dias. Voltei para o 4, ainda mantido.
3. **O banco que vem no Node.** Parecia ideal, uma dependência a menos. Mas ainda é [candidato a versão final](https://nodejs.org/api/sqlite.html) e grava vazio quando falta um dado. Num sistema de prazos, data vazia é perigosa. Testei a alternativa escolhida, e ela dá erro.
4. **O furo do dono do pedido.** Apareceu ao ler a OWASP sobre vazamento, não nas entrevistas. Bastaria alguém escrever com o número do pedido de outra pessoa.

**Custo da etapa:** cerca de US$ 4, **estimado**, entre 2 e 7. **Acumulado:** cerca de US$ 11, entre 7 e 18. Não inclui a conversa de coordenação.

## 15. O que o sponsor decide agora

**Como a busca na política deve começar?**

- **Simples, comparando na etapa 4 (recomendo):** começa pelo tipo e testa a busca por significado com os mesmos casos. Você aprende as duas e fica com a que ganhar.
- **Por significado desde já:** você constrói o RAG mais conhecido do mercado, com mais peças para manter e sem prova de que ajuda aqui.
- **Só simples:** é o menor trabalho, mas você não vê embeddings funcionando neste projeto.

Recomendo a primeira porque transforma uma opinião em teste, e saber mostrar que o simples bastou é uma boa história de FDE. Escolher também aprova o desenho e as mudanças nos requisitos.

## 16. O que você precisará fazer na etapa 4

1. **Instalar o [Ollama](https://docs.ollama.com/windows)** no Windows. Pede Windows 10 22H2 ou mais novo e driver NVIDIA 551.61 ou mais novo. Não exige administrador.
2. **Instalar o Node 26** e conferir o Git.
3. **Separar uns 25 GB de disco.** Os três modelos somam até 18 GB. Dá para guardá-los em outro disco.
4. **Fechar o ComfyUI** enquanto o teste roda, porque os dois disputam a placa.
5. **Rodar um comando** e deixar trabalhando. O teste será um script que grava o resultado num arquivo.
6. **Escrever 10 mensagens de cliente,** do jeito que gente de verdade escreve, com erro de digitação e raiva.
7. **Conferir 20 correções,** para saber se a correção automática é confiável.

Os passos 6 e 7 devem ser a parte mais longa do seu tempo. Não instale nada ainda: o roteiro exato vem na etapa 4.

## 17. Crítica do próprio trabalho

- **Nada disso foi construído.** É um desenho. A etapa 4 pode derrubar partes dele.
- **Os marcadores são aposta.** Um modelo pequeno pode errá-los ou escrever texto duro. Será medido.
- **Talvez a IA nem precise redigir.** Com 16 regras, textos prontos podem empatar. Por isso a etapa 4 terá um terceiro competidor: resposta pronta, sem modelo. Se empatar, o modelo só identifica o assunto.
- **Tirar endereço de texto livre é imperfeito.** CPF tem formato; endereço, não. O que alivia é o modelo rodar na própria máquina.
- **Os 8 GB estão no limite.** Se o modelo não couber inteiro na placa, parte vai para o processador e fica lento.
- **Conferir o dono pelo e-mail tem falha.** Quem compra com um e-mail e reclama com outro vai para uma pessoa. A cobertura de 6 em 10 pode sofrer.

## 18. Termos novos

**Arquitetura:** são as partes do sistema e como conversam. **No projeto:** um programa, um banco e um modelo.

**Monolito:** é tudo num programa só. **No projeto:** é escolha, porque duas pessoas vão manter.

**Quantização:** é comprimir o modelo, perdendo um pouco de precisão. **No projeto:** é o que faz um modelo de 9 bilhões de parâmetros ocupar uns 6 GB.

**Contexto:** é quanto texto o modelo consegue ler por vez. **No projeto:** mensagem, dados e regras cabem com folga, mas quanto mais contexto, mais memória da placa.

**Embedding:** é um texto transformado em números, para comparar sentidos. **No projeto:** só entra no experimento da etapa 4.

**Menor privilégio:** é dar a cada peça só o acesso de que precisa. **No projeto:** a IA lê o caso e grava rascunho.

**Injeção indireta:** é a ordem escondida num conteúdo que a IA lê, não digitada por quem conversa. **No projeto:** poderia vir num anexo, e por isso anexos não vão ao modelo.

**Fixar versão:** é usar sempre o mesmo arquivo, identificado por um código. **No projeto:** o sistema recusa um modelo diferente do que foi testado.

## 19. De PO para FDE: o que muda

- **O "não" técnico precisa de motivo de negócio.** "Sem banco vetorial" convence quando vem com "a política cabe em uma página".
- **Falha é parte do escopo.** Um PO descreve o caminho feliz; o FDE pergunta o que acontece se o envio não confirmar.
- **Quem mantém também é usuário.** O Renato pesou mais que a tecnologia da moda.

## 20. Para fixar

Responda antes de abrir as [respostas](4-respostas.md).

1. Por que o modelo escreve {{PRAZO}} em vez da data?
2. Buscar regras pelo tipo ainda é RAG?
3. O agente foi enganado e quer ver o pedido de outro cliente. O que o impede?
4. O envio deu erro de tempo. Por que não tentar de novo automaticamente?
5. Por que o conector consulta o Salesforce, em vez de o Salesforce avisar?
6. Em que situação você trocaria o SQLite?

## Fontes

Abertas em 27/12/2026, em trechos. As anteriores continuam listadas nas [etapas](../etapa-1-descoberta/README.md#fontes) [passadas](../etapa-2-requisitos/README.md#fontes). As de tecnologia e de segurança estão nos anexos [1](1-tecnologias.md) e [2](2-guardrails.md).
