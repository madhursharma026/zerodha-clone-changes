// pages/api/socket.js

import { ethers } from 'ethers'
import { Server } from 'socket.io'

const priceFeeds = {
  AUD: '0xB0C712f98daE15264c8E26132BCC91C40aD4d5F9',
  BTC: '0x1b44F3514812d835EB1BDB0acB33d3fA3351Ee43',
  CSPX: '0x4b531A318B0e44B549F3b2f824721b3D0d51930A',
  CZK: '0xC32f0A9D70A34B9E7377C10FDAd88512596f61EA',
  DAI: '0x14866185B1962B63C3Ea9E03Bc1da838bab34C19',
  ETH: '0x694AA1769357215DE4FAC081bf1f309aDC325306',
  EUR: '0x1a81afB8146aeFfCFc5E50e8479e826E7D55b910',
  EUTBL: '0x07A4307f42c4E20A26C06398E81406BEe037a8f5',
  FORTH: '0x070bF128E88A4520b3EfA65AB1e4Eb6F0F9E6632',
  GBP: '0x91FAB41F5f3bE955963a986366edAcff1aaeaa83',
  GHO: '0x635A86F9fdD16Ff09A0701C305D3a845F1758b8E',
  IB01: '0xB677bfBc9B09a3469695f40477d05bc9BcB15F50',
  IBTA: '0x5c13b249846540F81c093Bc342b5d963a7518145',
  JPY: '0x8A6af2B75F23831ADc973ce6288e5329F63D86c6',
  LINK: '0xc59E3633BAAC79493d908e63626716e204A45EdF',
  PYUSD: '0x57020Ba11D61b188a1Fd390b108D233D87c06057',
  SNX: '0xc0F82A46033b8BdBA4Bb0B0e28Bc2006F64355bC',
  SUSDE: '0x6f7be09227d98Ce1Df812d5Bc745c0c775507E92',
  USCC: '0xE38b0917888d0d5d8d03B7371d5214A1aF8e1892',
  USDC: '0xA2F78ab2355fe2f984D808B5CeE7FD0A93D5270E',
  USDE: '0x55ec7c3ed0d7CB5DF4d3d8bfEd2ecaf28b4638fb',
  USDG: '0x90E422f6B8cB0bD178C0F84764ad790715cbc2aa',
  USDL: '0x5376B13E1622CB498E0E95F328fC7547e827fcC8',
  WSTETH: '0xaaabb530434B0EeAAc9A42E25dbC6A22D7bE218E',
  XAU: '0xC5981F461d74c46eB4b0CF3f4Ec79f025573B0Ea',
}

const aggregatorV3InterfaceABI = [
  {
    inputs: [],
    name: 'latestRoundData',
    outputs: [
      { internalType: 'uint80', name: 'roundId', type: 'uint80' },
      { internalType: 'int256', name: 'answer', type: 'int256' },
      { internalType: 'uint256', name: 'startedAt', type: 'uint256' },
      { internalType: 'uint256', name: 'updatedAt', type: 'uint256' },
      { internalType: 'uint80', name: 'answeredInRound', type: 'uint80' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
]

const provider = new ethers.providers.JsonRpcProvider(
  'https://eth-sepolia.g.alchemy.com/v2/xCZmvvUAQdxJ-6XEaXEES'
)

export default function handler(req, res) {
  if (!res.socket.server.io) {
    console.log('✅ Initializing Socket.IO')

    const io = new Server(res.socket.server, {
      path: '/api/socket_io',
    })

    res.socket.server.io = io

    io.on('connection', (socket) => {
      console.log('🧠 New client connected')

      let lastPrices = {}

      const sendPrices = async () => {
        const prices = {}

        for (const symbol of Object.keys(priceFeeds)) {
          const contract = new ethers.Contract(
            priceFeeds[symbol],
            aggregatorV3InterfaceABI,
            provider
          )
          const data = await contract.latestRoundData()
          let price = Number(data.answer) / 1e8

          // 🔧 Simulate small price changes for testing (±0.5%)
          const randomFluctuation = 1 + (Math.random() - 0.5) * 0.01
          price = price * randomFluctuation

          prices[symbol] = Number(price.toFixed(8))
        }

        socket.emit('prices', prices)
        lastPrices = prices
      }

      provider.on('block', sendPrices)
      sendPrices()

      socket.on('disconnect', () => {
        console.log('❌ Client disconnected')
      })
    })
  }

  res.end()
}
