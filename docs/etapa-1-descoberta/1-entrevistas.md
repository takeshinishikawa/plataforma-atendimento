# Anexo 1: As entrevistas

> Pessoas e respostas **inventadas**. O valor está nas perguntas e na ordem delas.

## Como conduzir

1. **Pergunte sobre o passado, não sobre o futuro.** "Me conta o último caso" traz fato. "Você usaria uma IA?" traz gentileza.
2. **Peça para ver.** A tela mostra o que a pessoa esquece de contar.
3. **Pergunte o número e de onde ele vem.** "Uns 10 minutos" é opinião até alguém medir.
4. **Não apresente solução.** Quem ouve a solução passa a responder sobre ela.
5. **Ouça mais de um papel.** A verdade costuma estar na diferença entre eles.

## Marina, diretora de operações (sponsor)

**O que fez você procurar ajuda agora?**
"A Black Friday. A fila passou de mil chamados e perdemos clientes. Quero IA para a equipe escrever mais rápido."

> **Por que perguntar "agora":** revela o que doeu de verdade. Repare que ela já trouxe a solução. Anote, mas não aceite ainda.

**Se der certo, o que vai estar diferente em seis meses?**
"Ninguém espera mais de um dia. E eu não preciso contratar mais dois."

**Como você sabe que o problema é escrever?**
"É o que o Carlos me passa. Medir, a gente não mede."

> **A pergunta mais importante da conversa.** Mostrou que a causa era suposição.

**O que não pode acontecer de jeito nenhum?**
"Prometer o que a loja não cumpre. E devolver dinheiro sem ninguém ver."

> Pergunta que gera guardrails. Foi daqui que o reembolso ficou fora da primeira versão.

## Carlos, líder do atendimento

**Como um chamado chega até um atendente?**
"Eu distribuo às 8h30 e às 14h. Olho o título e mando para quem sabe do assunto."

**E o que chega às 14h10?**
"Fica para amanhã cedo."

> **Siga a exceção.** Parte da espera de 19 horas nasce na distribuição, não na escrita.

**Quando dois atendentes respondem diferente, quem está certo?**
"Depende. Tem o PDF, a planilha de exceções e o que eu aviso no grupo. Vale o mais novo."

> Existem três fontes da verdade. Para o RAG, precisa haver uma.

**Posso ver 50 respostas do mês passado, sorteadas?**
"Pode. Mas já aviso que o pessoal é bom."

> Sorteadas, não escolhidas por ele. Sete contrariavam a política.

## Júlia, atendente há dois anos

**Me mostra o último caso de troca que você pegou?**
Ela abriu cinco janelas: Salesforce, ERP, transportadora, PDF e planilha. Copiou o número do pedido quatro vezes.

> **Observar vale mais que perguntar.** Ninguém tinha falado das cinco janelas.

**O que mais te atrasa?**
"Achar as coisas. Escrever eu já tenho pronto, uso meus textos."

> Contradiz a diretora. É a virada da descoberta.

**Que caso você odeia pegar?**
"Quando vem tudo junto. Consta entregue, a pessoa não recebeu, e tem outro pedido com defeito. Não tem roteiro."

> Aqui está o caso para um agente. Nos outros há roteiro.

**Se um rascunho viesse pronto, o que faria você não confiar?**
"Não saber de onde ele tirou a regra."

> Vira requisito: mostrar o trecho da política ao lado do rascunho.

## Renato, TI

**De onde dá para ler o pedido sem abrir o ERP?**
"Tem uma API de consulta. Só leitura. O site já usa."

> **API** é a porta por onde um sistema pede dados a outro. No projeto, é ela que traz o pedido para dentro do caso.

**O que não pode sair da empresa?**
"CPF, endereço e pagamento. Se for para IA de fora, a Beatriz tem que aprovar."

**Quem cuida do sistema depois que o projeto acaba?**
"Sou eu e mais um. Se for complicado, morre."

> **Pergunta de FDE, rara em PO.** Limita a arquitetura: poucas peças e um manual.

## Beatriz, jurídico e proteção de dados

**Leia comigo esta regra: "7 dias a partir da compra". Está certa?**
"Não. Para compra online, conta do recebimento. Isso está publicado assim?"

> **Leve o documento, não a pergunta genérica.** "A política está em dia?" teria recebido um "sim".

**A política recusa produto com a caixa aberta. A lei permite?**
"O artigo 49 não traz essa exceção escrita. Quero revisar antes de a IA repetir isso."

> O CDC realmente não lista essa exceção no art. 49. A interpretação fica com o jurídico.

**Que tipo de caso nunca pode ser respondido sem você?**
"Ameaça de processo, Procon, acidente com produto e dado vazado."

> Vira regra de encaminhamento imediato para uma pessoa.

## O que cada um disse e o que os fatos mostraram

- **"O problema é escrever":** escrever leva 5,5 minutos; procurar leva 10,5.
- **"O pessoal é bom":** é, mas trabalha com três fontes que se contradizem.
- **"A política está publicada":** está, e contraria a lei em dois itens.
- **"Falta gente":** falta tempo, e parte dele se perde copiando número de pedido.
