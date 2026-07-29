import { useState, useEffect } from 'react';

type Option = {
    title: string;
    value: string;
};

const useDropdownSelection = (
    options: Option[],
    value?: string
) => {
    const [selectedOption, setSelectedOption] = useState<Option | null>(null);

    useEffect(() => {
        if (value) {
            const selected = options.find(
                (opt) => opt.value === value || opt.title === value
            );
            setSelectedOption(selected || null);
        } else {
            setSelectedOption(null);
        }
    }, [value, options]);

    return { selectedOption, setSelectedOption };
};

export { useDropdownSelection };