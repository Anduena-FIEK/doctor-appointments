import { Wallet } from 'ethers'
import fs from 'node:fs'

const envPath = new URL('./.env', import.meta.url)
const current = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : ''

if (current.includes('PRIVATE_KEY=')) {
  console.log('PRIVATE_KEY ekziston tashmë te .env. Nuk krijova portofol të ri.')
} else {
  const wallet = Wallet.createRandom()
  const prefix = current === '' || current.endsWith('\n') ? '' : '\n'
  fs.appendFileSync(envPath, `${prefix}PRIVATE_KEY=${wallet.privateKey}\n`)
  console.log('Portofoli u krijua. Adresa publike:', wallet.address)
}
