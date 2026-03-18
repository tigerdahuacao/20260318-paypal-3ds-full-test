import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface ApiConfig {
  baseUrl: string
  timeout: number
}

export interface TestCardInfo {
  cardNumber: string
  expiry: string
  cvv: string
}

export interface PayPalState {
  clientId: string
  secretKey: string
  currentScenario: string | null
  apiConfig: ApiConfig
  testCards: Record<string, TestCardInfo>
  theme: 'light' | 'dark'
  setClientId: (id: string) => void
  setSecretKey: (key: string) => void
  setCurrentScenario: (scenario: string | null) => void
  setApiConfig: (config: Partial<ApiConfig>) => void
  setTestCard: (scenarioStatus: string, card: TestCardInfo) => void
  setTheme: (theme: 'light' | 'dark') => void
  toggleTheme: () => void
  resetConfig: () => void
}

// PayPal 沙箱测试卡号 - 美国地区
const DEFAULT_TEST_CARDS: Record<string, TestCardInfo> = {
  // Test Case 1: Successful Frictionless Authentication (Y)
  'Y': { cardNumber: '4868719196829038', expiry: '2028-12', cvv: '123' },
  // Test Case 3: Attempts Stand-In Frictionless Authentication (A)
  'A': { cardNumber: '4868719581920723', expiry: '2028-12', cvv: '123' },
  // Test Case 2: Failed Frictionless Authentication (N)
  'N': { cardNumber: '4868719158130060', expiry: '2028-12', cvv: '123' },
  // Test Case 7: Successful Step-up Authentication (Challenge) - 使用 Y 卡模拟
  'C': { cardNumber: '4868719166101368', expiry: '2028-12', cvv: '123' },
  // Test Case 4: Unavailable Frictionless Authentication (U)
  'U': { cardNumber: '4868719033482561', expiry: '2028-12', cvv: '123' },
  // Test Case 6: Authentication Not Available on Lookup (Bypass) - enrollment_status = U
  'B': { cardNumber: '4868719488651967', expiry: '2028-12', cvv: '123' },
  // Test Case 5: Rejected Frictionless Authentication (R)
  'R': { cardNumber: '4868719081564153', expiry: '2028-12', cvv: '123' },
}

const DEFAULT_CONFIG: Pick<PayPalState, 'clientId' | 'secretKey' | 'apiConfig' | 'testCards' | 'theme'> = {
  clientId: 'Aa9Fj_yJs0Ylv2ZxdwWd-5ATa8vNqnn8ykMXksfwk5TRR0zvu1XoTZRhrAvI5YtnyaIJrFSanfQUq-9O',
  secretKey: 'ELMHpqnP61kMOWIiz0NF-xKTmBXehYcgl6fv5VVJOpe_Usm57VCnjosY0tD78dAVo2CXglhQ4GVJql87',
  apiConfig: {
    baseUrl: 'https://api-m.sandbox.paypal.com',
    timeout: 30000,
  },
  testCards: DEFAULT_TEST_CARDS,
  theme: 'dark',
}

export const usePayPalStore = create<PayPalState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_CONFIG,
      currentScenario: null,
      setClientId: (id: string) => set({ clientId: id }),
      setSecretKey: (key: string) => set({ secretKey: key }),
      setCurrentScenario: (scenario: string | null) => set({ currentScenario: scenario }),
      setApiConfig: (config: Partial<ApiConfig>) =>
        set((state) => ({
          apiConfig: { ...state.apiConfig, ...config },
        })),
      setTestCard: (scenarioStatus: string, card: TestCardInfo) =>
        set((state) => ({
          testCards: { ...state.testCards, [scenarioStatus]: card },
        })),
      setTheme: (theme: 'light' | 'dark') => set({ theme }),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      resetConfig: () =>
        set({
          ...DEFAULT_CONFIG,
          currentScenario: null,
        }),
    }),
    {
      name: 'paypal-3ds-config',
      partialize: (state) => ({
        clientId: state.clientId,
        secretKey: state.secretKey,
        apiConfig: state.apiConfig,
        testCards: state.testCards,
        theme: state.theme,
      }),
    }
  )
)
