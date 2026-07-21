import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAuthStore } from '@/lib/auth-store';

export interface SubscriptionPlan {
  id: string;
  name: string;
  tier: 'free' | 'basic' | 'premium' | 'enterprise';
  price: number;
  billingCycle: 'monthly' | 'yearly';
  features: string[];
  limits: {
    streamingAccounts: number;
    academyCourses: number;
    apiCalls: number;
    storage: number;
    supportPriority: 'low' | 'medium' | 'high';
  };
}

const DEFAULT_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Plan Gratuito',
    tier: 'free',
    price: 0,
    billingCycle: 'monthly',
    features: [
      'Acceso básico al dashboard',
      '1 cuenta de streaming',
      '2 cursos de academia',
      'Soporte por email',
    ],
    limits: {
      streamingAccounts: 1,
      academyCourses: 2,
      apiCalls: 100,
      storage: 100,
      supportPriority: 'low',
    },
  },
  {
    id: 'basic',
    name: 'Plan Básico',
    tier: 'basic',
    price: 19.99,
    billingCycle: 'monthly',
    features: [
      'Acceso completo al dashboard',
      '5 cuentas de streaming',
      '10 cursos de academia',
      'Soporte prioritario',
      'Reportes básicos',
    ],
    limits: {
      streamingAccounts: 5,
      academyCourses: 10,
      apiCalls: 1000,
      storage: 1024,
      supportPriority: 'medium',
    },
  },
  {
    id: 'premium',
    name: 'Plan Premium',
    tier: 'premium',
    price: 49.99,
    billingCycle: 'monthly',
    features: [
      'Acceso completo al dashboard',
      '20 cuentas de streaming',
      '50 cursos de academia',
      'Soporte 24/7',
      'Reportes avanzados',
      'API completa',
      'Almacenamiento ampliado',
    ],
    limits: {
      streamingAccounts: 20,
      academyCourses: 50,
      apiCalls: 10000,
      storage: 10240,
      supportPriority: 'high',
    },
  },
  {
    id: 'enterprise',
    name: 'Plan Enterprise',
    tier: 'enterprise',
    price: 149.99,
    billingCycle: 'monthly',
    features: [
      'Acceso ilimitado al dashboard',
      'Cuentas de streaming ilimitadas',
      'Cursos de academia ilimitados',
      'Soporte dedicado 24/7',
      'Reportes personalizados',
      'API completa con alto límite',
      'Almacenamiento ilimitado',
      'Integraciones personalizadas',
      'Gerente de cuenta dedicado',
    ],
    limits: {
      streamingAccounts: Infinity,
      academyCourses: Infinity,
      apiCalls: Infinity,
      storage: Infinity,
      supportPriority: 'high',
    },
  },
];

function getDefaultPlanForRole(role: string | undefined): SubscriptionPlan {
  switch (role) {
    case 'super_admin':
    case 'admin':
      return DEFAULT_PLANS.find((p) => p.tier === 'enterprise')!;
    case 'provider':
      return DEFAULT_PLANS.find((p) => p.tier === 'premium')!;
    case 'employee':
      return DEFAULT_PLANS.find((p) => p.tier === 'basic')!;
    case 'client':
    default:
      return DEFAULT_PLANS.find((p) => p.tier === 'free')!;
  }
}

interface SubscriptionState {
  currentPlan: SubscriptionPlan;
  isActive: boolean;
  expiresAt: string | null;
  usage: {
    streamingAccounts: number;
    academyCourses: number;
    apiCalls: number;
    storage: number;
  };
  setPlan: (plan: SubscriptionPlan) => void;
  setUsage: (usage: Partial<SubscriptionState['usage']>) => void;
  hasFeature: (feature: string) => boolean;
  isWithinLimits: (resource: string) => boolean;
  getRemainingQuota: (resource: string) => number;
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => {
      const user = useAuthStore.getState().user;
      const defaultPlan = getDefaultPlanForRole(user?.role);

      return {
        currentPlan: defaultPlan,
        isActive: true,
        expiresAt: null,
        usage: {
          streamingAccounts: 0,
          academyCourses: 0,
          apiCalls: 0,
          storage: 0,
        },

        setPlan: (plan) => set({ currentPlan: plan }),

        setUsage: (usage) =>
          set((state) => ({
            usage: { ...state.usage, ...usage },
          })),

        hasFeature: (feature) => {
          const { currentPlan } = get();
          return currentPlan.features.some(
            (f) => f.toLowerCase().includes(feature.toLowerCase())
          );
        },

        isWithinLimits: (resource) => {
          const { currentPlan, usage } = get();
          const limit = currentPlan.limits[resource as keyof typeof currentPlan.limits];
          if (typeof limit !== 'number') return true;
          if (limit === Infinity) return true;
          const used = usage[resource as keyof typeof usage];
          if (used === undefined) return true;
          return used < limit;
        },

        getRemainingQuota: (resource) => {
          const { currentPlan, usage } = get();
          const limit = currentPlan.limits[resource as keyof typeof currentPlan.limits];
          if (typeof limit !== 'number') return Infinity;
          if (limit === Infinity) return Infinity;
          const used = usage[resource as keyof typeof usage];
          if (used === undefined) return limit;
          return Math.max(0, limit - used);
        },
      };
    },
    {
      name: 'subscription-storage',
      partialize: (state) => ({
        currentPlan: state.currentPlan,
        isActive: state.isActive,
        expiresAt: state.expiresAt,
        usage: state.usage,
      }),
    }
  )
);

export { DEFAULT_PLANS };
