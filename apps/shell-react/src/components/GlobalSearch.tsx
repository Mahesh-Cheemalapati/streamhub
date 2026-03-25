import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function GlobalSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/browse?q=${encodeURIComponent(trimmed)}`);
      setQuery('');
    }
  };

  return (
    <form className="global-search" onSubmit={handleSubmit} role="search" aria-label="Search StreamHub">
      <input
        className="global-search__input"
        type="search"
        placeholder="Search titles..."
        value={query}
        onChange={e => setQuery(e.target.value)}
        aria-label="Search for titles"
      />
    </form>
  );
}
