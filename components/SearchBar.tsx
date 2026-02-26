
import React, { useState, useEffect, useRef } from 'react';
import { getAddressSuggestions } from '../geminiService';

interface SearchBarProps {
  onSearch: (dest: string) => void;
  currentAddress?: string;
  lat: number;
  lng: number;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, currentAddress, lat, lng }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [groundingLinks, setGroundingLinks] = useState<any[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    if (query.length >= 3 && isFocused) {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
      
      setLoading(true);
      debounceRef.current = window.setTimeout(async () => {
        const { suggestions: results, links } = await getAddressSuggestions(query, lat, lng);
        setSuggestions(results);
        setGroundingLinks(links);
        setLoading(false);
      }, 1000);
    } else {
      if (!isFocused) {
        setSuggestions([]);
        setGroundingLinks([]);
      }
      setLoading(false);
    }

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [query, isFocused, lat, lng]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
      setIsFocused(false);
    }
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setQuery(suggestion);
    onSearch(suggestion);
    setSuggestions([]);
    setGroundingLinks([]);
    setIsFocused(false);
  };

  return (
    <div className="w-full max-w-md mx-auto relative">
      <div className="space-y-2 mb-2">
        <div className="flex items-center gap-2 px-4 py-1.5 bg-blue-900/10 dark:bg-blue-400/10 border border-blue-800/20 dark:border-blue-800/30 rounded-xl">
          <div className="w-1.5 h-1.5 bg-blue-800 dark:bg-blue-400 rounded-full"></div>
          <p className="text-[10px] font-bold text-blue-900 dark:text-blue-300 uppercase tracking-widest truncate">
            Partindo de: <span className="normal-case font-medium">{currentAddress || "Carregando localização..."}</span>
          </p>
        </div>
      </div>

      <div className="relative group z-30">
        <form onSubmit={handleSubmit} className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-800 transition-colors">
            <i className="fas fa-search"></i>
          </div>
          <input
            type="text"
            value={query}
            onFocus={() => setIsFocused(true)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Para onde vamos?"
            className="w-full h-14 pl-12 pr-4 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border-none focus:ring-2 focus:ring-blue-800 text-lg transition-all text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
          {loading && (
            <div className="absolute right-16 top-1/2 -translate-y-1/2">
              <i className="fas fa-circle-notch animate-spin text-blue-800"></i>
            </div>
          )}
          <button 
            type="submit"
            className="absolute right-2 top-2 bottom-2 px-4 bg-slate-950 dark:bg-blue-800 text-white rounded-xl font-semibold hover:bg-slate-800 dark:hover:bg-blue-700 transition-colors"
          >
            Ir
          </button>
        </form>

        {isFocused && (suggestions.length > 0 || groundingLinks.length > 0 || loading) && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 rounded-[24px] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in slide-in-from-top-2 max-h-[400px] overflow-y-auto">
            {suggestions.map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectSuggestion(suggestion)}
                className="w-full px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-4 border-b border-slate-50 dark:border-slate-800 last:border-none transition-colors group"
              >
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-blue-800 transition-colors">
                  <i className="fas fa-location-dot text-sm"></i>
                </div>
                <div className="flex-grow overflow-hidden">
                  <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{suggestion.split(',')[0]}</p>
                  <p className="text-xs text-slate-400 truncate">{suggestion.includes(',') ? suggestion.split(',').slice(1).join(',') : 'Endereço sugerido pela OnCar'}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
