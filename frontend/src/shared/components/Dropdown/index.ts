import { useDebounceSearch } from '@/shared/components/Dropdown/hooks/useDebounceSearch';
import { useDropdownSelection } from '@/shared/components/Dropdown/hooks/useDropdownSelection';
import { Dropdown } from '@/shared/components/Dropdown/ui/Dropdown';

export type Option = {
  title: string;
  value: string;
};

export { useDropdownSelection, useDebounceSearch, Dropdown };
