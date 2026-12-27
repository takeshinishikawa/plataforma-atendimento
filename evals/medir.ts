// Um comando só: confere o computador, mede, e pode ser interrompido e retomado.
import { ServidorForaDoAr } from '../src/modelo.ts'
import { medir, Parar } from './comparar.ts'

try {
  await medir()
} catch (e) {
  if (e instanceof Parar) console.log(`\n${e.message}`)
  else if (e instanceof ServidorForaDoAr) console.log('\nO Ollama parou de responder. Nada do que já foi feito se perdeu.\nAbra o Ollama de novo e rode este arquivo outra vez: ele continua de onde parou.')
  else {
    console.log('\nDeu um erro que eu não esperava. Copie as linhas abaixo e mande na conversa:')
    console.error(e)
  }
  process.exitCode = 1
}
