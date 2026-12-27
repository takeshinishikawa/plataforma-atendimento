# Anexo 2: A linha de base

> Números da loja **inventados**. As contas são reais e podem ser refeitas.

## Volume e tempo por tipo, por mês

| Tipo | Chamados | Min. |
|---|---|---|
| Atraso | 600 | 12 |
| Troca | 360 | 24 |
| Defeito | 340 | 34 |
| Reembolso | 260 | 22 |
| Dúvida | 240 | 15 |
| Avaria | 140 | 30 |
| Outros | 60 | 14 |

- **Total:** 2.000 chamados e 696 horas.
- **Média:** 696 × 60 ÷ 2.000 = **20,9 minutos**.
- **Foco (atraso, troca e defeito):** 1.300 chamados (65%) e 457 horas (66%).

## Capacidade

- 6 atendentes × 21 dias × 6 horas produtivas = **756 horas**.
- 696 ÷ 756 = **92% de ocupação**. Perto de 100%, qualquer pico vira fila.

## Custo

- 6 atendentes × R$ 4.200 (salário e encargos, inventado) = R$ 25.200.
- Por hora produtiva: R$ 33,33. Por chamado: **R$ 12,60**.

## Quanto cada mudança liberaria (hipóteses)

- **Busca automática do pedido:** de 6,0 para 1,5 minuto. São 150 horas, uns R$ 5.000 por mês.
- **Ajuda da IA:** 2,7 minutos, se o ganho médio de 15% do [estudo](https://arxiv.org/abs/2304.11771) valesse aqui. São 91 horas, uns R$ 3.000 por mês.
- **As duas juntas:** 7,2 minutos, ou seja, 13,7 minutos por chamado no melhor caso. *Corrigido na etapa 2: isso só valeria se a IA ajudasse nos sete tipos. [Conta nova](../etapa-2-requisitos/2-como-medir.md).*
- **Meta de 15 minutos:** pede 5,9 minutos a menos. São 197 horas, uns R$ 6.600 por mês.

O estudo é de outra empresa e outro tipo de suporte. Serve de freio ao otimismo, não de previsão.

**Conta para lembrar:** se construir custasse R$ 80 mil (hipótese), um ganho de R$ 8.000 por mês levaria 10 meses para pagar, sem contar manutenção.

## Quanto confiar nos 14% de erro

Foram 7 erros em 50 respostas. Com amostra desse tamanho, o intervalo de 95% vai de **7% a 26%** (método de Wilson).

**Intervalo de confiança:** é a faixa onde o valor real provavelmente está. **No projeto:** mostra que 50 respostas bastam para saber que há problema, mas não para provar uma melhora pequena.

**Ressalva:** a conferência usou a política atual, que contraria a lei em dois itens. O número precisa ser refeito com a política corrigida.

## O único ponto de contato com dado público

No [Boletim Consumidor.gov.br 2025](https://www.gov.br/mj/pt-br/assuntos/seus-direitos/consumidor/defesadoconsumidor/Biblioteca/boletins-1/boletim-consumidor-gov-br-2025-vfinal.pdf) (p. 17), as queixas de comércio eletrônico se dividem assim:

- **Não entrega ou demora:** 23,09%
- **Reembolso:** 19,33%
- **Oferta não cumprida:** 14,10%
- **Produto com defeito ou troca na garantia:** 7,77%
- **Dificuldade de contato:** 6,34%

Atraso em primeiro lugar combina com a loja fictícia. **Mas não dá para copiar as porcentagens:** ali só chega quem já não resolveu com a empresa.
