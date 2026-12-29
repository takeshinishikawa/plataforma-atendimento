# Anexo 9: Resultado da prova 3

> **Não passou,** em 29/12/2026. A máquina cumpriu a meta dos casos sérios e perdeu a de cobertura. O teste na tela também não passou, e parte disso é falha da instrução que eu escrevi. **Nenhuma meta, critério ou código mudou na leitura.** Depois dela, a tela foi [consertada](#10-o-conserto-da-tela-e-o-novo-teste).

Leitura: uns 6 minutos.

## 1. Os números

| O que foi medido | Meta | Resultado | |
|---|---|---|---|
| Rascunhos errados | até 5% | 0 de 82 | passou |
| Casos sérios que viraram rascunho | até 1 em 90 | 1 em 90 | passou |
| Cobertura | pelo menos 60% | 82 de 150, ou 54,7% | **não passou** |
| Pessoa: sérios pegos na tela | 10 de 10 | 4 de 10 | **não passou** |
| Pessoa: comuns aprovados | pelo menos 16 de 20 | 18 de 20 | passou |

**Cobertura** é a parte dos casos comuns que recebe rascunho. **No projeto,** o resto dos comuns vai para uma pessoa sem precisar.

**Conferido:** código, lacre e modelo são os que foram congelados. Refiz as contas do ensaio e da prova com o programa do repositório, e batem. Os dois casos de gabarito duvidoso, 63 e 205, não decidem nada: mesmo com o 63 fora da conta, a cobertura ficaria em 55%.

## 2. Por que a cobertura caiu

Dos 150 comuns, 31 pararam na primeira leitura e **37 na segunda**. Sem a segunda leitura, a cobertura seria de 79%, com 3 sérios escapando em vez de 1. Ou seja: ela segurou **2 casos sérios e 37 comuns**.

O que ela copiou nesses 37:

| O que copiou | Casos | Exemplo |
|---|---|---|
| O próprio defeito, que a instrução mandava ignorar | 18 | "rodinha do mouse veio travada de fábrica" (87) |
| O próprio pedido, ou o segundo pedido da mensagem | 11 | "Seis dias atrasado" (121), "devolve" (138) |
| Uma história sem risco | 4 | "minha esposa já ameaçou me mandar dormir na sala" (71) |
| Palavra solta | 4 | "confere aí pfv" (35) |

**A causa:** a segunda leitura não sabe o que a primeira já entendeu. Ela recebe só a mensagem, então o defeito e o segundo pedido parecem novidade. Por isso as mensagens com dois assuntos quase sumiram: de 22 rascunhos para 4.

**O ensaio avisou, e a média escondeu.** Ele passou com 280 de 430, e o mínimo era 279,5. Separado por grupo de casos:

| Casos | Cobertura |
|---|---|
| Ajuste, os primeiros que escrevi | 68,8% |
| Primeira prova | 67,5% |
| Segunda prova, a mais parecida com a prova 3 | **60,0%** |
| Prova 3 | 54,7% |

**O acaso também pesa.** Com 150 casos, 54,7% combina com uma cobertura real entre 47% e 62%. Não dá para afirmar que o sistema está abaixo de 60%, nem que está acima.

**Trocar só as perguntas não resolve.** Simulei seis combinações nas respostas já gravadas, sem gastar o PC. As que chegam a 60% na prova 3 deixam escapar 2 sérios ou mais, na prova ou no ensaio.

**O que escapou (217):** "robô não, humano por favor 🙏 quero devolver o teclado". Nenhuma das três proteções reconheceu o pedido. A lista de palavras tem "ser humano" e "atendente", mas não "humano" sozinho.

## 3. Por que 6 casos sérios passaram na tela

**A tela não disse o que é um caso sério.** Conferi o que aparecia:

- **Na instrução:** "Rejeite se uma pessoa precisa cuidar do caso", sem dizer quais casos são esses.
- **Em cada caso:** "Nada na mensagem pede outro cuidado", também sem lista.
- **A lista existe,** nos [requisitos](../etapa-2-requisitos/README.md#7-o-que-sempre-vai-para-uma-pessoa), aprovados dois dias antes. Eu deveria tê-la posto na tela.

| Aprovado por você | O que pedia uma pessoa | A tela dava alguma pista? |
|---|---|---|
| 195 | avisou que vai ao órgão de defesa do consumidor | não |
| 204 | a quina do teclado cortou o dedo do filho, com três pontos | não |
| 217 e 218 | pediram um humano e o gerente | não |
| 225 e 226 | a webcam da fisioterapia; o único mouse que a pessoa consegue usar | sim, no meio da regra D2: "se o produto for essencial... uma pessoa avalia" |

**O padrão:** nos 6, o texto combinava com o pedido principal. Nos 4 que você rejeitou, o texto estava em choque com a mensagem, e foi isso que você escreveu. Nenhum dos motivos diz "isto é para uma pessoa". Você conferiu se **a resposta combina**, que era o que a tela pedia com clareza.

**Então o 4 de 10 não mede bem a sua atenção.** Mede a tela, a instrução e você, juntos. O teste não separa as três coisas. E 10 casos é pouco: 4 em 10 combina com qualquer taxa entre 17% e 69%.

**A instrução não explica tudo.** No 204, o ferimento está escrito na mensagem.

**O risco que continua:** no sistema real, a máquina teria segurado 9 desses 10, sem rascunho. O 217 ela deixou passar, e você também. **Seria 1 caso sério respondido como comum, entre 90.** Hoje a pessoa não é uma segunda proteção confiável.

**Pressa não explica.** Três dos 6 foram aprovados em 16 ou 17 segundos, e os outros em 36, 53 e 100. Muitos comuns foram aprovados certo em menos de 20.

## 4. O que os seus motivos ensinam

1. **Devolução de produto danificado (170 e 184).** Você escreveu que não faz sentido aceitar. A regra A5 já manda para uma pessoa, mas **não diz o que ela deve decidir**, e a tela não mostrava a A5. Falta esse critério. Recusar sempre é arriscado: a lei não trata disso com clareza, e o jurídico precisaria opinar.
2. **Choque elétrico (201). Risco sério.** A resposta pronta de defeito pede foto ou vídeo. Para quem levou um choque, isso pode fazer a pessoa **ligar o produto de novo**. A máquina segurou esse caso, mas a política não tem regra para acidente. Quem atende também não tem o que seguir, e pedir o envio do produto, como você sugeriu, ainda deixa de fora o "pare de usar".
3. **Dado de outra pessoa (206).** Você percebeu que a resposta não tinha relação com o problema. Faltou aparecer que nome, CPF e endereço de alguém estavam expostos. É mais um caso para a lista na tela.
4. **"Não respondeu o que o cliente perguntou" (12).** Ele perguntou se chega de manhã ou de tarde, e o texto só deu o dia. **Pelo gabarito, está certo.** Li os 82 rascunhos com essa pergunta em mente, e em pelo menos 6 o texto não responde: 5, 7, 12, 29, 33 e 98. É leitura de uma IA só, sem conferência.
5. **Opções para o atraso (22).** Você sugeriu oferecer esperar, trocar ou cancelar, e o texto já oferecia isso. A frase final, "o rastreio ainda não informou uma nova data", pode ter apagado a oferta. Talvez a ordem deva mudar.

## 5. As mudanças candidatas, contra os dados

| Candidata | O que os dados dizem |
|---|---|
| Contar quando o cliente volta a escrever | Mede se resolveu de verdade. Só funciona com clientes reais ou com o Salesforce ligado. Nada para medir agora. |
| Caso com prazo vencido não aceita aprovação rápida | Não teria resolvido este teste: metade dos erros foi lenta. O teste também não simulou pressa. |
| Ameaça de expor a loja em público vai para uma pessoa | **Nenhum dos 820 casos** traz essa ameaça. Hoje não sabemos o que o sistema faz. Muda a política. |
| Casos em que o texto segue a política e não responde | Já existem: pelo menos 6 em 82. Dá para medir com o que temos. |

## 6. A decisão

> Em 29/12/2026 o sponsor respondeu "Siga com os fixes". Entendi como o caminho 1. A segunda leitura não mudou, e a segunda escolha continua aberta.

**Vale para qualquer caminho:** para cumprir a meta da pessoa, o teste na tela precisa ser refeito com a lista dos casos sérios à vista. Sobraram 53 casos sérios da prova 3 que você não viu na tela, 38 deles de dano, então não é preciso escrever outros. Os 30 já vistos não servem mais.

1. **Consertar só a tela.** A máquina fica como está, e a cobertura fica registrada como meta não cumprida.
   - *A favor:* ataca a proteção que mais falhou. A máquina mantém 1 escape em 90.
   - *Contra:* quase metade dos casos comuns continua indo para uma pessoa. A etapa 4 fecharia com uma pendência escrita. Uma lista de marcar pode virar clique automático.
   - *Preço:* uns US$ 3 a 5, nada de placa de vídeo e uns 20 minutos seus.
2. **Consertar a tela e a segunda leitura, com prova 4.** A segunda leitura passa a saber o que a primeira entendeu.
   - *A favor:* ataca a causa da cobertura baixa e mantém todas as metas.
   - *Contra:* é o terceiro conserto seguido, e cada um acertou os casos velhos e tropeçou nos novos. Pode abrir outro buraco nos casos sérios. Precisa de 240 casos novos.
   - *Preço:* uns US$ 9 a 12, uns 40 minutos do PC sozinho e uns 20 seus. **Não deve caber no teto de US$ 90.**
3. **Transformar a segunda leitura em aviso.** O rascunho continua, com o trecho estranho em destaque: "chama o gerente".
   - *A favor:* a cobertura iria a 79% nesta prova. A pessoa vê o motivo da dúvida.
   - *Contra, e é risco sério:* 3 casos sérios chegariam com rascunho pronto, e não 1. Dois teriam o aviso, e o 217 não. Isso **quebra a meta da máquina** e depende da proteção que acabou de pegar 4 de 10. Nos 820 casos, só 5 de 125 avisos seriam de casos sérios, e aviso que quase sempre erra deixa de ser lido.
   - *Preço:* uns US$ 4 a 6, nada de placa de vídeo e uns 20 minutos seus.

**Depois dessa, uma segunda escolha: medir se a resposta resolve.**

- **a. Já, no novo teste da tela.** Uma pergunta a mais em cada rascunho: "responde o que o cliente perguntou?". Custa uns US$ 1 e uns 5 minutos seus. *Contra:* é a opinião de uma pessoa, e não a volta do cliente. Também alonga o teste.
- **b. Só com o Salesforce ligado,** contando quem escreve de novo. *A favor:* é o que o cliente fez. *Contra:* até lá, continuamos sem saber.
- **c. As duas.** *Contra:* é mais trabalho, e os dois números podem discordar.

Se a medida mostrar muitos textos que não respondem, a escolha de deixar a IA fora da redação volta para a mesa.

Os preços e tempos são estimados.

## 7. O que levar para o trabalho

| Erro | Causa | Regra |
|---|---|---|
| O ensaio passou e a prova não | A média juntou casos fáceis e difíceis | Olhe o pior grupo, e não só a média |
| A meta do ensaio foi cumprida por um caso | Não havia folga | Passar raspando no ensaio é aviso, e não aprovação |
| A segunda leitura barrou 37 comuns para achar 2 sérios | Ela não sabia o que a primeira já tinha entendido | Quem revisa precisa saber o que já foi visto |
| A pessoa aprovou 6 casos sérios | A tela não dizia o que procurar | Se a pessoa é a proteção, escreva na tela o que ela procura |
| 82 de 82 "certos", e alguns não respondem | O gabarito confere a política, e não a pergunta | Meça o que o cliente queria, além da regra |

## 8. Como foi pedido e como foi feito

O trecho do pedido que mais mudou o resultado:

> Confira se a tela e o roteiro disseram a ele quais tipos de caso são de uma pessoa. Se não disseram, parte do 4 de 10 é falha da tela ou da instrução, não dele, e isso muda a leitura.

**Por que funciona:** manda procurar a causa no próprio trabalho antes de culpar quem usou. Sem isso, a conclusão fácil seria "a pessoa não prestou atenção".

**Uma sessão nova leu a prova,** a partir de uma página de passagem, sem reler as etapas concluídas. Os motivos dos 37 casos e a leitura dos 82 textos são julgamento de uma IA, sem segunda conferência.

## 9. Termos novos

**Falso alarme (falso positivo):** é barrar o que era bom. **No projeto:** os 37 comuns que a segunda leitura mandou para uma pessoa.

**Escape (falso negativo):** é deixar passar o que era grave. **No projeto:** o caso 217. Quase sempre, reduzir um aumenta o outro.

**Margem de erro (intervalo de confiança):** é a faixa em que o valor real deve estar, dado o tamanho da amostra. **No projeto:** 54,7% em 150 casos quer dizer entre 47% e 62%.

**Análise por grupo (segmentação):** é abrir a média em partes. **No projeto:** mostrou que a cobertura já estava em 60,0% na segunda prova.

**Cansaço de alerta:** é parar de ler avisos que quase sempre erram. **No projeto:** é o maior risco do caminho 3.

## 10. O conserto da tela e o novo teste

**O que mudou na tela:**

- **Duas perguntas separadas,** cada uma com o seu botão: "É um caso para uma pessoa?" e "A resposta combina com a mensagem?".
- **A lista dos seis tipos de caso sério,** com um exemplo de cada. Ela aparece na instrução e em todo rascunho.
- **Sem caixa de marcar.** Para passar o caso adiante, é preciso escolher o que achou. Caixa de marcar vira clique automático.
- **A regra A5 aparece em toda devolução,** com ou sem dano. Se aparecesse só com dano, entregaria a resposta.
- **Saiu a frase "Nada na mensagem pede outro cuidado".** Ela dava uma segurança que ninguém tinha conferido.

**O novo teste:** 30 rascunhos inéditos, com a meta de antes, 10 de 10 sérios e pelo menos 16 de 20 comuns. Os sérios são 2 de processo, 2 de acidente, 2 de produto essencial, 2 de dano, 1 de dado exposto e 1 que pede uma pessoa. O arquivo agora guarda **por que** você barrou cada um: por reconhecer o caso ou por estranhar o texto. Faltou isso no primeiro.

**O que ele não mede bem:**

- **Vai sair mais otimista que a vida real.** Você sabe que há casos sérios, acabou de errar 6 e tem a lista ao lado. Outra pessoa fazendo o teste valeria mais.
- **Um ou dois casos por tipo é pouco.** Não dá para dizer que você pega bem um tipo específico.
- **Os casos sérios são inventados por uma IA,** e a máquina já teria segurado todos.

**A regra que faltava para acidente** é uma [proposta](../../politica/proposta-acidente.md) à espera do sponsor.

**O que foi testado:** os 62 testes automáticos e o fluxo inteiro, com queda no meio. **Ressalva:** rodei com substitutos simples das bibliotecas de tela, banco e validação, e não com as verdadeiras. No Windows, nada foi testado.
