import React, { useState, useRef, useEffect } from 'react';

interface InlineDropdownEditProps {
  value: string;
  onSave: (val: string) => void;
  options: { label: string; value: string }[];
  placeholder?: string;
  inputClassName?: string;
  textClassName?: string;
  editing: boolean;
  onRequestEdit: () => void;
  onCancelEdit?: () => void;
  renderDisplay?: (val: string) => React.ReactNode;
}

const InlineDropdownEdit: React.FC<InlineDropdownEditProps> = ({
  value,
  onSave,
  options,
  placeholder = '',
  inputClassName = '',
  textClassName = '',
  editing,
  onRequestEdit,
  onCancelEdit,
  renderDisplay,
}) => {
  const [inputValue, setInputValue] = useState(value);
  const selectRef = useRef<HTMLSelectElement | null>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value, editing]);

  useEffect(() => {
    if (editing && selectRef.current) {
      selectRef.current.focus();
    }
  }, [editing]);

  const handleSave = () => {
    onSave(inputValue);
    if (onCancelEdit) onCancelEdit();
  };

  const handleCancel = () => {
    setInputValue(value);
    if (onCancelEdit) onCancelEdit();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  if (editing) {
    return (
      <select
        ref={selectRef}
        value={inputValue}
        onChange={e => setInputValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className={`bg-muted border border-border rounded px-2 py-1 outline-none focus:ring-2 focus:ring-primary ${inputClassName}`}
      >
        <option value="" disabled>{placeholder}</option>
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    );
  }

  return (
    <span
      className={textClassName + ' cursor-pointer hover:bg-muted/80 px-2 py-1 rounded'}
      onClick={onRequestEdit}
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') onRequestEdit();
      }}
      role="button"
      aria-label="Edit dropdown field"
    >
      {renderDisplay ? renderDisplay(value) : (value ? options.find(opt => opt.value === value)?.label : <span className="text-muted-foreground">{placeholder}</span>)}
    </span>
  );
};

export default InlineDropdownEdit;
