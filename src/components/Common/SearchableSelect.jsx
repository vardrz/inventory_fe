import React from 'react';
import Select from 'react-select';

const SearchableSelect = ({
    label,
    name,
    value,
    onChange,
    options,
    placeholder = 'Pilih...',
    error,
    required = false,
    isDisabled = false,
    isClearable = true,
    className = '',
    ...props
}) => {
    const customStyles = {
        control: (base, state) => ({
            ...base,
            borderColor: error ? '#ef4444' : state.isFocused ? '#0ea5e9' : '#d1d5db',
            boxShadow: state.isFocused ? '0 0 0 2px rgba(14, 165, 233, 0.2)' : 'none',
            '&:hover': {
                borderColor: state.isFocused ? '#0ea5e9' : '#9ca3af',
            },
        }),
    };

    return (
        <div className={`mb-4 ${className}`}>
            {label && (
                <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}
            <Select
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                options={options}
                placeholder={placeholder}
                isDisabled={isDisabled}
                isClearable={isClearable}
                styles={customStyles}
                {...props}
            />
            {error && (
                <p className="mt-1 text-sm text-red-600">{error}</p>
            )}
        </div>
    );
};

export default SearchableSelect;
