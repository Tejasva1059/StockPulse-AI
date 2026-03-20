/**
 * AI Search Bar Component - ChatGPT-like search interface
 */
import React, { useState, useEffect, useRef } from 'react';
import { Search, Sparkles, X, Loader2, ArrowRight } from 'lucide-react';
import { signalApi } from '../services/api';

const AISearchBar = ({ onSearchResults, onClose }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const defaultSuggestions = [
    'Show bullish stocks today',
    'High confidence signals',
    'Low risk opportunities',
    'Banking sector signals',
    'Tech stocks with breakout',
    'Best buy recommendations',
  ];

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    let isMounted = true;
    const timer = setTimeout(async () => {
      if (query.length === 0) {
        if (isMounted) setSuggestions(defaultSuggestions);
        return;
      }

      try {
        const response = await signalApi.getSearchSuggestions(query);
        if (isMounted && response?.suggestions?.length) {
          setSuggestions(response.suggestions);
          return;
        }
      } catch (err) {
        // Fall back to local matching if network call fails.
      }

      const filtered = defaultSuggestions.filter((s) =>
        s.toLowerCase().includes(query.toLowerCase())
      );
      if (isMounted) setSuggestions(filtered);
    }, 180);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [query]);

  const handleSearch = async (searchQuery = query) => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await signalApi.searchSignals(searchQuery);
      onSearchResults(result);
    } catch (err) {
      console.error('Search failed:', err);
      setError('Search failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
    if (e.key === 'Escape') {
      onClose?.();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion);
    handleSearch(suggestion);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-8 sm:pt-20 bg-dark-900/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl mx-3 sm:mx-4">
        {/* Search Input */}
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            placeholder="Ask anything... e.g., 'Show bullish stocks today'"
            className="w-full bg-dark-700 border border-dark-500 rounded-2xl py-4 pl-14 pr-24 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-base sm:text-lg"
          />

          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {isLoading ? (
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
            ) : (
              <button
                onClick={() => handleSearch()}
                disabled={!query.trim()}
                className="p-2 bg-primary rounded-xl text-dark-900 hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Search className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-3 p-3 bg-danger/20 border border-danger/30 rounded-lg text-danger text-sm">
            {error}
          </div>
        )}

        {/* Suggestions */}
        {(isFocused || query.length === 0) && suggestions.length > 0 && (
          <div className="mt-3 bg-dark-700 border border-dark-500 rounded-xl overflow-hidden animate-slide-in">
            <div className="px-4 py-2 border-b border-dark-500">
              <span className="text-xs text-gray-500 font-medium">
                {query ? 'Suggestions' : 'Try asking...'}
              </span>
            </div>
            <div className="divide-y divide-dark-500">
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-dark-600 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Search className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-300">{suggestion}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-primary transition-colors" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Keyboard Hints */}
        <div className="mt-4 flex items-center justify-center gap-4 text-xs text-gray-600">
          <span>
            <kbd className="px-2 py-1 bg-dark-600 rounded text-gray-400">Enter</kbd> to search
          </span>
          <span>
            <kbd className="px-2 py-1 bg-dark-600 rounded text-gray-400">Esc</kbd> to close
          </span>
        </div>
      </div>
    </div>
  );
};

export default AISearchBar;
