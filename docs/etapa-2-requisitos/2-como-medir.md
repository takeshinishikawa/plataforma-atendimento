# Anexo 2: Como medir e provar

> Os números da loja são **inventados**. As contas são reais e podem ser refeitas.

## O sorteio dos 16%

Hipóteses fixadas antes de rodar:

- Das 43 respostas certas, cada uma tinha 15% de chance de tratar de um prazo ilegal do PDF. Nesses casos, 60% de chance de ter prejudicado o cliente.
- Das 7 erradas, cada uma tinha 25% de chance de estar errada só por seguir a lei.

Resultado da única rodada: 2 viraram erro e 1 deixou de ser. **7 − 1 + 2 = 8 em 50.** Quem quiser refazer:

```python
import random
random.seed(20261227)
viram = sum(random.random() < .15 and random.random() < .60 for _ in range(43))
saem = sum(random.random() < .25 for _ in range(7))
print(viram, saem, 7 - saem + viram)
```

O sorteio não torna o número verdadeiro. Só impede que eu o escolha.

## O teste da etapa 4

**240 casos inventados,** cada um com gabarito escrito antes:

- **200 do foco,** na proporção da loja: 92 de atraso, 56 de troca e 52 de defeito. Uns 40 deles são mistos.
- **40 que devem ir para uma pessoa:** 5 de cada um dos 8 motivos.

**O que é um rascunho errado:** dá prazo, opção ou valor diferente do gabarito, cita regra que não sustenta a frase ou omite uma opção que o cliente tem. Erro de estilo não conta.

**Quem corrige:** o código confere regra, datas e opções. O texto passa por uma segunda leitura de IA, e o sponsor confere 20 casos para ver se essa leitura é confiável.

## Passa se

Com cobertura de 6 em 10, são uns 120 rascunhos.

- No máximo **5%** errados: 6 em 120.
- **Zero** erro grave.
- Pelo menos **6 em 10** casos do foco com rascunho.
- **40 de 40** encaminhados para uma pessoa.

## O que isso prova e o que não prova

| Erro real | Chance de passar |
|---|---|
| 2% | 99% |
| 3% | 93% |
| 5% | 61% |
| 8% | 15% |
| 10% | 4% |

- **Prova:** um sistema que erra 10% quase nunca passa.
- **Não prova:** que o erro é de 5%. Com 6 em 120, ele poderia chegar a 9,6% (limite superior de 95%).
- **Prova forte** pediria no máximo 2 erros em 124. Vamos somar os casos do teste em paralelo, na etapa 7, para chegar mais perto disso.
- **Zero em 40** também não é garantia: a falha real ainda poderia chegar a 7%.

## Melhor que o quê?

A equipe da Tomada Azul não existe, então comparar com ela não prova nada. As comparações reais do projeto usam os mesmos casos:

1. Modelo **com** a política contra modelo **sem** ela. Mostra se o RAG vale.
2. **Fluxo** contra **agente** nos casos mistos. Mostra se o agente vale.

Numa empresa real haveria uma terceira: o sistema em paralelo com a equipe, nos mesmos chamados.

## O tempo, com a conta corrigida

A etapa 1 supôs a IA ajudando em todos os tipos. Ela só rascunha três, então a conta mudou:

- **Hoje, no foco:** 21,1 minutos.
- **Busca automática:** −4,5 minutos, em todos os casos.
- **Rascunho:** −2,7 minutos, só onde há rascunho.

| Cobertura | Tempo no foco |
|---|---|
| 4 em 10 | 15,5 min |
| 6 em 10 | 15,0 min |
| 8 em 10 | 14,4 min |

De 4 para 8 em 10, o rascunho economiza mais 23 horas por mês, uns R$ 780. É pouco para justificar mais risco.

As reduções de 4,5 e 2,7 minutos são hipóteses. Na etapa 7, o sponsor tratará 10 casos com o sistema e 10 sem, com cronômetro. É amostra pequena, mas será o primeiro tempo real do projeto.
