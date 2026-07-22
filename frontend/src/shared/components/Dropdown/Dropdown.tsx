import React, { useState, useEffect, useRef, useCallback } from 'react';
import styles from './Dropdown.module.css';

type Option = {
  title: string;
  value?: string;
};

type DropdownProps = {
  title: string;
  options: Option[];
  value?: string;
  onChange?: (value: string) => void;
  searchable?: boolean;
  placeholder?: string;
  loading?: boolean;
  onSearch?: (query: string) => void;
  debounceDelay?: number;
  minSearchLength?: number;
  noResultsMessage?: string;
};

const Dropdown = ({
  title,
  options,
  value,
  onChange,
  searchable = false,
  placeholder = 'Search...',
  loading = false,
  onSearch,
  debounceDelay = 300,
  minSearchLength = 2,
  noResultsMessage = 'No results found',
}: DropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredOptions, setFilteredOptions] = useState<Option[]>(options);
  const [selectedOption, setSelectedOption] = useState<Option | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const isControlled = value !== undefined;

  useEffect(() => {
    setFilteredOptions(options);
  }, [options]);

  useEffect(() => {
    if (searchable && onSearch) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      if (searchQuery.trim().length >= minSearchLength) {
        debounceTimerRef.current = window.setTimeout(() => {
          onSearch(searchQuery.trim());
        }, debounceDelay);
      } else if (searchQuery.trim().length === 0) {
        onSearch('');
      }

      return () => {
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
      };
    }
  }, [searchQuery, searchable, onSearch, debounceDelay, minSearchLength]);

  useEffect(() => {
    if (isControlled && value) {
      const selected = options.find(opt => 
        opt.value === value || opt.title === value
      );
      if (selected) {
        setSelectedOption(selected);
      }
    }
  }, [value, options, isControlled]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setHighlightedIndex(-1);
        if (searchable) {
          setSearchQuery('');
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [searchable]);

  const handleOptionSelect = useCallback((option: Option) => {
    setSelectedOption(option);
    if (onChange) {
      onChange(option.value || option.title);
    }
    setIsOpen(false);
    setSearchQuery('');
    setHighlightedIndex(-1);
    if (searchInputRef.current) {
      searchInputRef.current.blur();
    }
  }, [onChange]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setHighlightedIndex(-1);
    setIsOpen(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => 
        prev < filteredOptions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter' && highlightedIndex >= 0) {
      e.preventDefault();
      handleOptionSelect(filteredOptions[highlightedIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setHighlightedIndex(-1);
    }
  };

  const getDisplayValue = () => {
    if (selectedOption) {
      return selectedOption.title;
    }
    return '';
  };

  return (
    <div className={styles.dropdownContainer} ref={dropdownRef}>
      <label className={styles.label}>{title}</label>
      
      <div className={styles.dropdownWrapper}>
        <div
          className={styles.dropdownHeader}
          onClick={() => {
            setIsOpen(!isOpen);
            if (!isOpen && searchable) {
              setTimeout(() => searchInputRef.current?.focus(), 0);
            }
          }}
        >
          {searchable && isOpen ? (
            <input
              ref={searchInputRef}
              type="text"
              className={styles.searchInput}
              placeholder={placeholder}
              value={searchQuery}
              onChange={handleSearchChange}
              onKeyDown={handleKeyDown}
              onClick={(e) => e.stopPropagation()}
              autoFocus
            />
          ) : (
            <span className={styles.selectedValue}>
              {getDisplayValue() || placeholder}
            </span>
          )}
          <span className={styles.arrow}>{isOpen ? '▲' : '▼'}</span>
        </div>

        {isOpen && (
          <ul className={styles.dropdownList}>
            {loading ? (
              <li className={styles.loadingItem}>Loading...</li>
            ) : filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <li
                  key={index}
                  className={`${styles.optionItem} ${
                    highlightedIndex === index ? styles.highlighted : ''
                  } ${selectedOption?.title === option.title ? styles.selected : ''}`}
                  onClick={() => handleOptionSelect(option)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onMouseLeave={() => setHighlightedIndex(-1)}
                >
                  {option.title}
                </li>
              ))
            ) : (
              <li className={styles.noResults}>{noResultsMessage}</li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Dropdown;