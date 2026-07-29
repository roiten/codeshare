import {
    Box,
    Button,
    Input,
    Spinner,
    Text,
    Menu,
} from '@chakra-ui/react';
import {FiChevronDown, FiChevronUp} from 'react-icons/fi';
import {useState} from 'react';
import {useDebounceSearch, useDropdownSelection} from "@/shared/components/Dropdown";

type Option = {
    title: string;
    value: string;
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

const Dropdown = (
    {
        title,
        options,
        value,
        onChange,
        searchable = false,
        placeholder = 'Select an option',
        loading = false,
        onSearch,
        debounceDelay = 300,
        minSearchLength = 2,
        noResultsMessage = 'No results found',
    }: DropdownProps) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);

    const {selectedOption, setSelectedOption} = useDropdownSelection(options, value);
    const {handleSearch} = useDebounceSearch(onSearch, debounceDelay, minSearchLength);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const query = e.target.value;
        setSearchQuery(query);
        handleSearch(query);
    };

    const handleOptionSelect = (option: Option) => {
        setSelectedOption(option);
        onChange?.(option.value);
        setSearchQuery('');
        setIsOpen(false);
    };

    const displayText = selectedOption?.title || placeholder;

    return (
        <Box>
            <Text mb={2} fontWeight="medium" fontSize="sm">
                {title}
            </Text>

            <Menu.Root open={isOpen} onOpenChange={(details) => setIsOpen(details.open)}>
                <Menu.Trigger asChild>
                    <Button
                        width="100%"
                        textAlign="left"
                        variant="outline"
                        justifyContent="space-between"
                        px={3}
                        py={2}
                        h="auto"
                        minH="40px"
                    >
                        <Text truncate color={selectedOption ? 'fg' : 'fg.muted'}>
                            {displayText}
                        </Text>
                        {isOpen ? <FiChevronUp/> : <FiChevronDown/>}
                    </Button>
                </Menu.Trigger>

                <Menu.Positioner>
                    <Menu.Content
                        maxH="300px"
                        overflowY="auto"
                        minW="unset"
                        p={1}
                    >
                        {searchable && (
                            <Box px={2} py={2}>
                                <Input
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    placeholder={placeholder}
                                    size="sm"
                                    autoFocus
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </Box>
                        )}

                        {loading ? (
                            <Box p={4} textAlign="center">
                                <Spinner size="sm"/>
                            </Box>
                        ) : options.length > 0 ? (
                            options.map((option) => (
                                <Menu.Item
                                    key={option.value}
                                    value={option.value}
                                    onSelect={() => handleOptionSelect(option)}
                                    bg={selectedOption?.value === option.value ? 'blue.50' : undefined}
                                >
                                    {option.title}
                                </Menu.Item>
                            ))
                        ) : (
                            <Menu.Item
                                value="no-results"
                                disabled
                            >
                                {searchQuery && searchQuery.length < minSearchLength
                                    ? `Type at least ${minSearchLength} characters`
                                    : noResultsMessage}
                            </Menu.Item>
                        )}
                    </Menu.Content>
                </Menu.Positioner>
            </Menu.Root>
        </Box>
    );
};

export {Dropdown};