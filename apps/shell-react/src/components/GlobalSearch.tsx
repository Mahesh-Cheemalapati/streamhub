import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';

export default function GlobalSearch() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep input in sync when URL changes (e.g. navigating away from /browse clears it)
  useEffect(() => {
    if (location.pathname !== '/browse') {
      setQuery('');
    } else {
      setQuery(searchParams.get('q') ?? '');
    }
  }, [location.pathname, searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/browse?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/browse');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const trimmed = value.trim();
      if (trimmed) {
        navigate(`/browse?q=${encodeURIComponent(trimmed)}`);
      } else if (location.pathname === '/browse') {
        navigate('/browse');
      }
    }, 300);
  };

  return (
    <form
      className="global-search"
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search StreamHub"
    >
      <input
        className="global-search__input"
        type="search"
        placeholder="Search titles..."
        value={query}
        onChange={handleChange}
        aria-label="Search for titles"
      />
    </form>
  );
}
