import { createContext, useContext, useEffect, useRef, useState } from 'react'
import io from 'socket.io-client'

const PriceContext = createContext()

export function PriceProvider({ children }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const previousPricesRef = useRef({})

  useEffect(() => {
    fetch('/api/socket') // trigger server socket init
    const socket = io({ path: '/api/socket_io' })

    socket.on('connect', () => {
      console.log('🟢 Connected to WebSocket')
    })

    socket.on('prices', (prices) => {
      const prev = previousPricesRef.current

      const pricesArray = Object.entries(prices).map(([name, price]) => {
        const previous = prev[name]

        let change = 0
        let percent = 0

        if (previous !== undefined && previous !== 0) {
          change = price - previous
          percent = (change / previous) * 100
        }

        return {
          name,
          price: price.toFixed(2),
          change: change.toFixed(2),
          percent: percent.toFixed(2),
        }
      })

      previousPricesRef.current = prices
      setData(pricesArray)
      setLoading(false)
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  return (
    <PriceContext.Provider value={{ data, loading }}>
      {children}
    </PriceContext.Provider>
  )
}

export function usePrices() {
  return useContext(PriceContext)
}
