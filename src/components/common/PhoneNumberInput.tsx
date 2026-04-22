/**
 * Reusable Phone Number Input Component
 * Wraps react-phone-input-2 with consistent styling
 */
import React from 'react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

interface PhoneNumberInputProps {
    value: string;
    onChange: (value: string) => void;
    error?: string;
    label?: string;
    required?: boolean;
    disabled?: boolean;
    placeholder?: string;
    defaultCountry?: string;
    name?: string;
}

const PhoneNumberInput: React.FC<PhoneNumberInputProps> = ({
    value,
    onChange,
    error,
    label,
    required = false,
    disabled = false,
    placeholder = 'Enter phone number',
    defaultCountry = 'bh',
    name = 'phone',
}) => {
    return (
        <div className="w-full">
            {label && (
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}
            <div
                className={`rounded-md border transition focus-within:ring-2 focus-within:ring-blue-500 ${error ? 'border-red-500' : 'border-gray-300'
                    } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            >
                <PhoneInput
                    country={defaultCountry}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    placeholder={placeholder}
                    enableSearch
                    autoFormat
                    inputProps={{
                        name: name,
                        required: required,
                    }}
                    inputClass={`!w-full !h-11 !border-none !rounded-md !pl-14 !text-sm focus:!outline-none ${disabled ? '!bg-gray-100 !cursor-not-allowed' : ''
                        }`}
                    containerClass="!w-full"
                    buttonClass={`!h-11 !border-none !rounded-l-md ${disabled ? '!bg-gray-100 !cursor-not-allowed' : ''
                        }`}
                />
            </div>
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>
    );
};

export default PhoneNumberInput;
