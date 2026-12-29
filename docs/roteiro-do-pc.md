# Roteiro único para o PC

> **Não há nada para rodar agora.** A prova 3 já foi feita, e o [resultado](etapa-4-evals/9-resultado-prova-3.md) espera uma decisão. O texto abaixo fica como registro.

Atualizado em 29/12/2026. São dois blocos: **ver as telas** e **rodar a prova 3**. Você pode fazer um agora e o outro depois.

## 1. Atualizar

Feche as janelas pretas do projeto, abra o PowerShell na pasta dele e rode:

```powershell
git pull
npm.cmd ci
```

O segundo comando baixa as bibliotecas grátis para dentro da pasta. Se você já o rodou, pode rodar de novo sem problema. Seus resultados continuam onde estão.

**Se baixou em ZIP,** baixe de novo e extraia numa pasta nova.

## 2. Ver as telas

Vale a pena fazer isto primeiro. Não usa a placa de vídeo. Abra `5-abrir-telas.cmd` e experimente:

1. **Entre como Júlia,** no alto, abra um caso com rascunho e aprove.
2. **Rejeite outro** e diga o motivo. Ele passa para uma pessoa.
3. **Troque para Carlos,** abra **Política** e proponha mudar `A1` de 7 para 10 dias. Salve e olhe o efeito nas respostas.
4. **Tente publicar como Carlos.** Não há botão, porque quem edita não aprova.
5. **Troque para Beatriz,** leia, marque a caixa e publique.
6. **Volte aos casos** e abra um de devolução. A data já conta 10 dias.

Para recomeçar do zero, feche a janela e apague a pasta `app\dados`.

**Conte na conversa o que achou estranho, difícil de achar ou faltando.**

## 3. Rodar a prova 3

Feche o ComfyUI, deixe o Ollama aberto e abra `4-rodar-tudo.cmd`.

| Parte | O que faz | Tempo |
|---|---|---|
| 1 | Ensaia a segunda leitura nos casos já conhecidos | de 10 a 25 minutos |
| 2 | Roda a prova 3, só se o ensaio passar | uns 10 minutos |
| 3 | Abre o teste na tela, com 30 rascunhos | uns 15 minutos seus |

Os tempos são estimados pela velocidade do seu PC nas provas anteriores.

**Na parte 3, quem lê é você,** sem ajuda de IA. Aprove o que pode ir como está. Rejeite o que precisa de uma pessoa ou está errado, e diga por quê. Não edite o texto.

**Se cair ou fechar,** abra o mesmo arquivo. Ele continua de onde parou e pula o que já terminou.

## 4. Mandar um arquivo

Só um, da pasta `evals\resultados`:

```
ENVIAR-A-PROVA-3.json
```

**Mande mesmo se aparecer "não passou"** ou se a prova não abrir. Não apague nada para tentar de novo.

## Se algo der errado

- **A janela explica** os casos comuns: Ollama fechado, modelo faltando, ComfyUI aberto, bibliotecas faltando.
- **O navegador não abriu:** copie o endereço que aparece na janela preta.
- **Outro erro:** copie o texto da janela e mande na conversa.
