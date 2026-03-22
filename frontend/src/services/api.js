/**
 * API Service for StockPulse AI - Enhanced Version
 * Handles all communication with the backend
 */
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const responseCache = new Map();
const AUTH_TOKEN_KEY = 'stockpulse_access_token';

export const authStorage = {
  getToken: () => localStorage.getItem(AUTH_TOKEN_KEY),
  setToken: (token) => {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
  },
  clearToken: () => localStorage.removeItem(AUTH_TOKEN_KEY),
};

const getCached = async (key, ttlMs, fetcher) => {
  const cached = responseCache.get(key);
  const now = Date.now();
  if (cached && now - cached.ts < ttlMs) {
    return cached.data;
  }
  const data = await fetcher();
  responseCache.set(key, { data, ts: now });
  return data;
};

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    const token = authStorage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

/**
 * Signal API endpoints
 */
export const signalApi = {
  // Get all signals
  getSignals: async (limit = 10, liveMode = false, demoMode = false) => {
    const key = `signals:${limit}:${liveMode}:${demoMode}`;
    const ttl = liveMode ? 1000 : 7000;
    return getCached(key, ttl, async () => {
      const response = await api.get(`/signals?limit=${limit}&live_mode=${liveMode}&demo_mode=${demoMode}`);
      return response.data;
    });
  },

  // Get live signals (optimized for auto-refresh)
  getLiveSignals: async (limit = 10, demoMode = false) => {
    const response = await api.get(`/signals/live?limit=${limit}&demo_mode=${demoMode}`);
    return response.data;
  },

  // Get missed opportunities list
  getMissedOpportunities: async () => {
    return getCached('missed-opportunities', 15000, async () => {
      const response = await api.get('/signals/missed-opportunities');
      return response.data;
    });
  },

  // Get portfolio-specific alerts
  getPortfolioAlerts: async () => {
    const response = await api.get('/signals/portfolio');
    return response.data;
  },

  // Get market summary
  getMarketSummary: async () => {
    return getCached('market-summary', 10000, async () => {
      const response = await api.get('/signals/market-summary');
      return response.data;
    });
  },

  // Get market mood indicator
  getMarketMood: async () => {
    return getCached('market-mood', 10000, async () => {
      const response = await api.get('/signals/market-mood');
      return response.data;
    });
  },

  // Get normalized market events from external connectors
  getMarketEvents: async (limit = 20, category = null) => {
    const key = `market-events:${limit}:${category || 'all'}`;
    return getCached(key, 20000, async () => {
      const params = new URLSearchParams({ limit: limit.toString() });
      if (category) params.append('category', category);
      const response = await api.get(`/signals/market-events?${params}`);
      return response.data;
    });
  },

  // Get feed connector status
  getMarketEventsStatus: async () => {
    const response = await api.get('/signals/market-events/status');
    return response.data;
  },

  // Force refresh external market feeds
  refreshMarketEvents: async () => {
    const response = await api.post('/signals/market-events/refresh');
    responseCache.forEach((_, key) => {
      if (key.startsWith('market-events:') || key.startsWith('market-events-history:')) {
        responseCache.delete(key);
      }
    });
    return response.data;
  },

  // Get persisted signal snapshots from radar history
  getSignalHistory: async (limit = 40, stockSymbol = null) => {
    const key = `signal-history:${limit}:${stockSymbol || 'all'}`;
    return getCached(key, 20000, async () => {
      const params = new URLSearchParams({ limit: limit.toString() });
      if (stockSymbol) params.append('stock_symbol', stockSymbol);
      const response = await api.get(`/signals/history?${params}`);
      return response.data;
    });
  },

  // Get persisted opportunity radar run metadata
  getRadarRunHistory: async (limit = 30) => {
    const key = `radar-run-history:${limit}`;
    return getCached(key, 20000, async () => {
      const response = await api.get(`/signals/opportunity-radar/history?limit=${limit}`);
      return response.data;
    });
  },

  // Get persisted market event archive
  getMarketEventsHistory: async (limit = 50, category = null, source = null) => {
    const key = `market-events-history:${limit}:${category || 'all'}:${source || 'all'}`;
    return getCached(key, 20000, async () => {
      const params = new URLSearchParams({ limit: limit.toString() });
      if (category) params.append('category', category);
      if (source) params.append('source', source);
      const response = await api.get(`/signals/market-events/history?${params}`);
      return response.data;
    });
  },

  // Get chart pattern intelligence for a stock
  getPatternIntelligence: async (symbol) => {
    const key = `pattern-intelligence:${symbol}`;
    return getCached(key, 60000, async () => {
      const response = await api.get(`/signals/pattern-intelligence/${encodeURIComponent(symbol)}`);
      return response.data;
    });
  },

  // Get "why this matters" explanation
  getWhyMatters: async (signalId, stockName, signalTypes, confidence, historicalSuccess) => {
    const params = new URLSearchParams({
      stock_name: stockName,
      signal_types: signalTypes.join(','),
      confidence: confidence.toString(),
      historical_success: historicalSuccess,
    });
    const response = await api.get(`/signals/why-matters/${signalId}?${params}`);
    return response.data;
  },

  // Smart AI Search
  searchSignals: async (query) => {
    const response = await api.post('/signals/chat', { query, include_portfolio: true });
    const payload = response.data;
    return {
      ...payload,
      explanation: payload.final_answer,
    };
  },

  // Get search suggestions
  getSearchSuggestions: async (partialQuery = '') => {
    const response = await api.get(`/signals/search/suggestions?q=${encodeURIComponent(partialQuery)}`);
    return response.data;
  },

  // Simulate investment
  simulateInvestment: async (stockSymbol, amount, entryDate = null) => {
    const response = await api.post('/signals/simulate', {
      stock_symbol: stockSymbol,
      investment_amount: amount,
      entry_date: entryDate,
    });
    return response.data;
  },

  // Simulate portfolio investment
  simulatePortfolio: async (stocks, amountPerStock = 10000) => {
    const params = new URLSearchParams();
    stocks.forEach((s) => params.append('stocks', s));
    params.append('amount_per_stock', amountPerStock.toString());
    const response = await api.post(`/signals/simulate/portfolio?${params}`);
    return response.data;
  },

  // Generate AI market video storyboard package
  generateMarketVideo: async (durationSeconds = 60, theme = 'daily-market-wrap') => {
    const response = await api.post('/signals/video-engine/generate', {
      duration_seconds: durationSeconds,
      theme,
    });
    return response.data;
  },
};

/**
 * Stock API endpoints
 */
export const stockApi = {
  // Get stock details
  getStockDetail: async (symbol) => {
    const response = await api.get(`/stock/${symbol}`);
    return response.data;
  },

  // Get stock chart data
  getStockChart: async (symbol, period = '1mo') => {
    const response = await api.get(`/stock/${symbol}/chart?period=${period}`);
    return response.data;
  },
};

/**
 * Portfolio API endpoints
 */
export const portfolioApi = {
  // Set portfolio
  setPortfolio: async (stocks) => {
    const response = await api.post('/portfolio', { stocks });
    return response.data;
  },

  // Get portfolio
  getPortfolio: async () => {
    const response = await api.get('/portfolio');
    return response.data;
  },

  // Get portfolio alerts
  getPortfolioAlerts: async () => {
    const response = await api.get('/portfolio/alerts');
    return response.data;
  },

  // Clear portfolio
  clearPortfolio: async () => {
    const response = await api.delete('/portfolio');
    return response.data;
  },
};

/**
 * Authentication API endpoints
 */
export const authApi = {
  register: async (username, password) => {
    const response = await api.post('/auth/register', { username, password });
    if (response.data?.access_token) {
      authStorage.setToken(response.data.access_token);
    }
    return response.data;
  },

  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    if (response.data?.access_token) {
      authStorage.setToken(response.data.access_token);
    }
    return response.data;
  },

  me: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  logout: () => {
    authStorage.clearToken();
    responseCache.clear();
  },
};

export default api;
