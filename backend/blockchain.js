import { ethers } from 'ethers'
import crypto from 'node:crypto'

const abi = [
  'function register(bytes32 hash) external',
  'function verify(bytes32 hash) external view returns (bool, uint256)',
]

let contract = null
let queue = Promise.resolve()

export function isChainConfigured() {
  return Boolean(process.env.RPC_URL && process.env.PRIVATE_KEY && process.env.CONTRACT_ADDRESS)
}

function getContract() {
  if (!contract) {
    const provider = new ethers.JsonRpcProvider(process.env.RPC_URL)
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider)
    contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, wallet)
  }
  return contract
}

export function newSalt() {
  return crypto.randomBytes(32).toString('hex')
}

export function computeHash(a) {
  const payload = JSON.stringify([
    a._id.toString(),
    a.doctor.toString(),
    a.type,
    a.date,
    a.time,
    a.version,
    a.salt,
  ])
  return ethers.keccak256(ethers.toUtf8Bytes(payload))
}

export function registerHash(hash) {
  const job = queue.then(async () => {
    const tx = await getContract().register(hash, {
      maxPriorityFeePerGas: ethers.parseUnits('30', 'gwei'),
      maxFeePerGas: ethers.parseUnits('60', 'gwei'),
    })
    const receipt = await tx.wait()
    return { txHash: receipt.hash }
  })
  queue = job.catch(() => {})
  return job
}

export async function verifyHash(hash) {
  const [verified, timestamp] = await getContract().verify(hash)
  return { verified, timestamp: Number(timestamp) }
}