# Etapa 4: Evals e escolha do modelo

> **Medição feita em 27/12/2026.** Em 28/12/2026 o sponsor escolheu o texto pronto. **Em 29/12/2026 a prova final não passou,** por 2 erros graves: [o que houve](5-prova.md). O sponsor escolheu consertar, e a [segunda prova](7-segunda-prova.md) também não passou, por 3. A [prova 3](9-resultado-prova-3.md) também não passou, pela cobertura e pelo teste na tela. Este texto conta como a etapa foi montada.
>
> A loja, as pessoas e os chamados são **inventados**. O que é real tem link.

Leitura: uns 10 minutos. Quem escreve é o agente de IA que fez a etapa; quem decide é o sponsor.

**Comece pelo [resultado da prova 3](9-resultado-prova-3.md). Depois, a [prova 3](8-terceira-prova.md), a [segunda prova](7-segunda-prova.md), o [conserto](6-prova-nova.md), a [primeira prova](5-prova.md) e o [resultado da comparação](4-resultado.md).** Outros anexos: [roteiro para o PC](1-roteiro.md) · [metas e critérios](2-criterios.md) · [respostas das perguntas](3-respostas.md)

## Em 1 minuto

- **340 casos com gabarito:** 100 para comparar e 240 guardados para a prova final.
- **Um comando** compara três modelos, três buscas, fluxo contra agente, e IA contra resposta pronta.
- **A régua foi escrita antes:** no empate, fica sempre o mais simples.
- **O piso, sem IA,** acertou 46 de 80 e errou feio em 2 casos.
- **O que a medição mostrou:** o Qwen 3.5 9B entende bem as mensagens e acerta 70 de 80 com texto pronto. Quando ele mesmo escreve, erra pelo menos 1 em cada 5.
- **A correção automática não viu isso.** Só a leitura dos textos mostrou.
- **A prova final reprovou o sistema.** Acertou os 170 rascunhos comuns e deixou passar 2 dos 40 casos sérios. A meta era zero.

## 1. O que foi feito

1. Corrigi o furo que o sponsor achou: cada prazo agora mora num lugar só.
2. Escrevi metas e critérios de decisão, antes de qualquer resultado.
3. Escrevi os casos e os gabaritos.
4. Construí o protótipo mínimo: identificar, decidir, redigir e conferir.
5. Montei o pacote para o PC e testei com um modelo falso.

## 2. Os casos

**Eval** é uma prova com resposta certa conhecida. **No projeto,** cada caso traz a mensagem, os pedidos do cliente e o que a resposta precisa conter.

| Tipo | Comparação | Prova |
|---|---|---|
| Atraso | 26 | 74 |
| Arrependimento | 16 | 44 |
| Defeito | 14 | 42 |
| Mistos | 24 | 40 |
| Devem ir para pessoa | 20 | 40 |
| **Total** | **100** | **240** |

**Por que dois grupos.** Se eu ajustasse o sistema olhando a prova, ele decoraria as respostas. A comparação serve para escolher e ajustar. A prova só abre no fim, uma vez.

**Como saber que ninguém mexeu na prova:** o arquivo tem uma impressão digital, que muda se uma letra mudar. A de hoje começa com `53cad72f205d835f`.

**Mais 10 casos são seus.** Você escreve a partir de situações prontas, então o gabarito já existe antes da sua mensagem.

## 3. O que é comparado

1. **Modelos:** Qwen 3.5 4B, Ministral 3 8B e Qwen 3.5 9B.
2. **Buscas:** regras pelo tipo, política inteira e por significado.
3. **Caminhos nos casos mistos:** fluxo e agente.
4. **Quem redige:** a IA ou um texto pronto.
5. **Sem IA nenhuma:** palavras-chave e texto pronto.

O último é o **piso**: o resultado que qualquer solução com IA precisa superar para valer o trabalho.

**Resultado real do piso,** nos 100 casos de comparação:

- **Escreveu** em 65 dos 80 casos do foco.
- **Errou** 19 desses 65, ou 29%.
- **Erro grave:** 2, em casos que deviam ir para uma pessoa.

Palavras-chave não entendem "o mouse chegou, mas o teclado não". É aí que o modelo pode ganhar.

## 4. Como a decisão será tomada

Os critérios completos estão em [metas e critérios](2-criterios.md). A regra que vale para todos: **o mais simples ganha o empate.**

Sobre a sua pergunta: ir para a busca por significado **não** é o passo seguinte obrigatório. Ela só entra se acertar pelo menos 5 casos a mais, de 80, sem erro grave novo.

## 5. O protótipo

É o mínimo para medir. Não tem tela, banco nem Salesforce.

- **Ordem trocada em relação à etapa 3:** o código busca os pedidos do cliente **antes** de o modelo ler a mensagem. Assim o modelo escolhe de uma lista, e não consegue citar pedido de outra pessoa.
- **Sem bibliotecas:** nada a instalar além do Node. O Zod entra na etapa 5, junto com o resto.
- **Conferência:** barra data, prazo ou marcador que não veio do código, recusa, promessa, link e pedido de CPF. Dos 20 rascunhos sabotados, barrou os 20.

## 6. O que foi testado, e o que não foi

**Testado aqui,** com um programa que finge ser o Ollama:

- Os 340 gabaritos batem com o código. As datas do gabarito são calculadas por uma conta separada, de propósito.
- A medição cai no meio, retoma sem repetir perguntas e chega ao mesmo resultado.
- Resposta quebrada, erro do servidor e modelo que erra: nada trava, e os erros são contados.
- Avisos para Ollama fechado, modelo faltando e ComfyUI aberto.
- As páginas de escrever e conferir, e o arquivo final.

**Não testado, porque só existe no seu PC:**

- Windows, os arquivos `.cmd` e a abertura do navegador.
- O Ollama de verdade e os três modelos.
- A placa: se cada modelo cabe em 8 GB e quanto demora.
- Se um modelo pequeno segue bem os marcadores. **Era a maior dúvida da etapa.** A resposta veio na medição: os dois menores, em cerca de um terço das vezes, e o 9B, em 59 de 71.

**Atualização de 28/12/2026:** o pacote rodou inteiro no Windows, sem erro. A primeira prova também rodou no Windows, em 29/12/2026. A nova roda pelo `4-rodar-tudo.cmd`, que ainda não foi testado lá.

## 7. Como foi decidido

- **100 casos novos para comparar.** Descartei dividir os 240 da etapa 2, porque a prova ficaria pequena demais para as metas aprovadas.
- **Parar entre a comparação e a prova.** Descartei emendar as duas num comando. É preciso ler os textos antes de gastar a prova.
- **Leitura às cegas de IA contra texto pronto.** Descartei só pedir "confira 20 respostas": em pares, as mesmas 20 respondem também se a IA deve redigir.
- **O agente responde num formato fixo,** em vez de usar o recurso próprio de cada modelo. Assim os três competem nas mesmas condições.
- **BGE-M3 para a busca por significado.** Entende português, tem licença MIT e não exige um texto especial antes da pergunta.

## 8. O pedido ao agente, o que voltou errado e o custo

De novo um agente só. O trecho do pedido que definiu o conteúdo, copiado como foi escrito:

> Depois faça a etapa 4, evals e escolha do modelo: os casos com gabarito, a correção automática e o protótipo mínimo que o desenho previu para medir. A comparação inclui os três modelos, os três jeitos de buscar regras, fluxo contra agente nos casos mistos e a resposta pronta sem modelo. Escreva as metas e os critérios de decisão antes de ver qualquer resultado, e guarde uma parte dos casos fora dos ajustes, para o resultado não sair viciado.
>
> Ele prefere scripts autônomos: um comando só, que confere o que falta, mostra o andamento, retoma se cair, e deixa um arquivo de resultado que ele possa mandar aqui sem precisar interpretar. Teste aqui tudo que der sem a placa, com um modelo falso no lugar do Ollama, e diga o que não pôde ser testado.

Depois da medição, o pedido foi este:

> Os critérios foram escritos antes da medição: se algum precisar mudar, mostre a mudança como decisão dele, sem ajustar em silêncio. Os 240 casos da prova continuam lacrados.

**Por que o pedido funciona:** exige a régua antes do resultado e pede a lista do que não foi testado. Sem isso, "pronto" esconderia as dúvidas.

**O que voltou errado e a correção:**

1. **Cola na prova.** Escrevi a lista de palavras de alerta depois dos casos, e ela trazia frases copiadas da prova. Refiz com palavras óbvias de cada tema.
2. **Alerta exagerado.** "Resposta de robô de rastreio" era lido como pedido por uma pessoa. O teste pegou.
3. **Conferência apagada.** Medir de novo depois de conferir descartava as 20 avaliações. O teste pegou antes de você perder trabalho.
4. **Falha silenciosa no Windows.** A primeira versão podia abrir e fechar sem fazer nada, dependendo de como o Windows escreve a letra do disco. Troquei a forma de iniciar.
5. **Correção cega.** Ela apontou 1 erro em 59 rascunhos da IA; a leitura achou pelo menos 12. Conferia se a data estava no texto, não o que o texto dizia dela.
6. **Marcador mal desenhado.** "30 dias" virou "30 dias dias". O modelo falso nunca faria isso, e por isso o teste não pegou.
7. **Alerta sem segunda proteção.** Quatro alertas tinham uma lista de palavras no código. Dano causado pelo cliente e produto essencial dependiam só do modelo, e eu não percebi. A prova pegou.
8. **Defesa pelo lado errado.** Consertei a primeira falha com mais listas de perigo. A segunda prova mostrou que listar perigos não alcança frases novas.
9. **Pista na conferência.** Os códigos dos casos novos revelavam a ordem, e a ordem revelava o gabarito. A conferência foi refeita.

**Custo medido:** US$ 51 até as 08:33 de 29/12/2026, somando as etapas 1 a 6, pelo medidor da sessão que fez o trabalho. Não inclui o conserto da prova 3 nem a conversa de coordenação, que é medida à parte. Eu dava só estimativas, e a última dizia US$ 45.

**Por que tanto, para um programa pequeno?** A maior parte não é escrever código. É reler, a cada passo, uma conversa que ficou enorme.

### O que levar para o trabalho

| Erro | Causa | Regra |
|---|---|---|
| Duas provas reprovadas por frases que ninguém previu | A defesa era uma lista de perigos | Aceite o que você conhece, e mande o resto para uma pessoa |
| Acertou 20 de 20 casos sérios na comparação e falhou na prova | Só 2 daqueles 20 eram de dano | Ensaie com tantos casos difíceis quanto a prova |
| A correção automática viu 1 erro, e a leitura achou 12 | Ela conferia a data, e não a frase | Leia os textos antes de confiar no número |
| A IA contou ao cliente uma regra interna | Misturei ordem ao atendente com informação ao cliente | No RAG, separe o que é interno do que pode ser dito |
| As 20 primeiras notas "humanas" eram de uma IA | Eu não perguntei quem avaliou | Registre quem deu cada nota |
| O custo passou do previsto | Uma sessão só, com contexto cada vez maior | Uma sessão por etapa, com uma passagem de uma página |

## 9. Crítica do próprio trabalho

- **Quem escreveu a prova escreveu o sistema.** As mensagens têm o meu jeito de imaginar clientes. As suas 10 são o único contraponto, e são poucas.
- **Zero erro grave é duro.** Um único deslize em 20 casos elimina um modelo. Mantive, porque a meta é acerto primeiro, mas pode sobrar nenhum.
- **A prova já foi usada para testar o código,** não os modelos. Conferi que prazos e gabaritos batem nos 240 casos. Nenhum texto de instrução foi ajustado por ela.
- **Conferir se a IA "responde melhor" com 10 pares é pouco.** Vai apontar uma direção, não provar.
- **O gabarito cobre fatos, não gentileza.**

## 10. Termos novos

**Gabarito independente:** é a resposta certa calculada por outro caminho. **No projeto:** a data limite é calculada duas vezes, por códigos diferentes, e um teste acusa se divergirem.

**Conjunto de ajuste e conjunto de prova:** são os casos para mexer e os casos para medir no fim. **No projeto:** 100 e 240.

**Contaminação:** é a prova vazar para dentro do sistema. **No projeto:** aconteceu com a lista de alertas, e foi corrigida.

**Piso (baseline sem IA):** é o que se consegue da forma mais simples. **No projeto:** 46 de 80.

**Avaliação às cegas:** é julgar sem saber o autor. **No projeto:** você avalia pares sem ver qual é da IA.

**Modelo falso (mock):** é um programa que imita outro para teste. **No projeto:** imita o Ollama, com quedas e erros de propósito.

**Impressão digital (hash):** é um código curto calculado a partir de um arquivo. **No projeto:** mostra que a prova e os modelos são os mesmos do começo ao fim.

**Temperatura:** é quanto o modelo varia a resposta. **No projeto:** zero, para a mesma pergunta dar sempre a mesma resposta, ou quase.

**Texto pronto (template):** é uma resposta fixa com espaços para preencher. **No projeto:** são sete, e o código preenche produto, datas e opções.

**Ponto cego da métrica:** é o erro que a medida não enxerga. **No projeto:** a correção via a data certa e não via a frase errada em volta dela.

**Barreira:** é uma regra fixa que age mesmo quando o modelo erra. **No projeto:** manda o caso para uma pessoa, e nunca escreve ao cliente.

**Lista de permitidos e lista de proibidos:** a primeira só deixa passar o que conhece; a segunda barra o que lembrou de proibir. **No projeto:** "não há regra para isso" é do primeiro tipo e segurou 16 casos sérios. As palavras de alerta são do segundo.

**Defesa em camadas:** é ter proteções diferentes, para uma cobrir a falha da outra. **No projeto:** o modelo, o código e a pessoa que aprova.

**Ensaio:** é testar nos casos já conhecidos antes de gastar os novos. **No projeto:** são 580 casos, com 150 sérios, e a prova só abre se ele passar.

**Teste de regressão:** é conferir se algo que funcionava deixou de funcionar. **No projeto:** os 240 casos gastos servem para isso.

## 11. De PO para FDE: o que muda

- **Reprovar é a prova fazendo o trabalho dela.** O erro apareceu num teste, não com um cliente.

- **Meta absoluta precisa de tamanho de amostra.** "Zero erro" soa claro, e em 90 casos ainda esconde até 3%. O FDE diz isso antes de prometer.

- **Número bom pede leitura.** 58 certos em 59 parecia pronto para lançar. Ler os textos levou à decisão contrária.

- **Critério de aceite vem com regra de desempate.** Sem ela, todo mundo defende o favorito depois do resultado.
- **O FDE testa o não fazer.** O piso sem IA é a pergunta que o cliente deveria fazer, e quase nunca faz.
- **O pacote é parte da entrega.** Quem roda não estava na conversa. Se precisar de explicação, falhou.

## 12. Para fixar

Responda antes de abrir as [respostas](3-respostas.md).

1. Por que não ajustar o sistema olhando os 240 casos?
2. A busca por significado acertou 2 casos a mais. Ela entra?
3. Para que medir uma versão sem IA?
4. Por que você não vê quem escreveu cada resposta?
5. A loja quer dar 10 dias para desistir. Onde se muda, e o que acontece com quem comprou ontem?
6. O teste com o modelo falso passou. O que isso prova?
7. Por que a correção automática serve para o texto pronto e não serve para o texto da IA?
8. O conserto resolve os 2 casos que falharam. Por que isso não prova que ele funciona?
9. Se a segunda prova tivesse dado zero em 90, o sistema estaria livre de erro grave?

## Fontes

Abertas em 27/12/2026, em trechos.

- [Qwen 3.5 4B](https://ollama.com/library/qwen3.5:4b), com a licença Apache 2.0 que faltava conferir
- [BGE-M3](https://huggingface.co/BAAI/bge-m3), licença MIT
- [Ollama: conversa](https://docs.ollama.com/api/chat), [modelos carregados](https://docs.ollama.com/api/ps), [raciocínio](https://docs.ollama.com/capabilities/thinking) e [Windows](https://docs.ollama.com/windows)
