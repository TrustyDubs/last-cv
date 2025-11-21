import React, { useState, useRef, useEffect } from 'react';

interface InlineDateEditProps {
  value: string | Date | null;
  onSave: (val: Date | null) => void;
  placeholder?: string;
  inputClassName?: string;
  textClassName?: string;
  editing: boolean;
  onRequestEdit: () => void;
  onCancelEdit?: () => void;
  renderDisplay?: (val: Date | null) => React.ReactNode;
  dateFormat?: string;
}

// NOTE: For a real app, swap this for your preferred datepicker (e.g. react-datepicker, shadcn/ui, MUI, etc.)
const InlineDateEdit: React.FC<InlineDateEditProps> = ({
  value,
  onSave,
  placeholder = '',
  inputClassName = '',
  textClassName = '',
  editing,
  onRequestEdit,
  onCancelEdit,
  renderDisplay,
  dateFormat = 'yyyy-MM-dd',
}) => {
  const [inputValue, setInputValue] = useState<string>(value ? (typeof value === 'string' ? value : value.toISOString().slice(0, 10)) : '');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setInputValue(value ? (typeof value === 'string' ? value : value.toISOString().slice(0, 10)) : '');
  }, [value, editing]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editing]);

  const handleSave = () => {
    const dateVal = inputValue ? new Date(inputValue) : null;
    onSave(dateVal);
    if (onCancelEdit) onCancelEdit();
  };

  const handleCancel = () => {
    setInputValue(value ? (typeof value === 'string' ? value : value.toISOString().slice(0, 10)) : '');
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
      <input
        ref={inputRef}
        type="date"
        value={inputValue}
        onChange={e => setInputValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={`bg-muted border border-border rounded px-2 py-1 outline-none focus:ring-2 focus:ring-primary ${inputClassName}`}
      />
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
      aria-label="Edit date field"
    >
      {renderDisplay ? renderDisplay(value ? new Date(inputValue) : null) : (inputValue ? new Date(inputValue).toLocaleDateString() : <span className="text-muted-foreground">{placeholder}</span>)}
    </span>
  );
};

export default InlineDateEdit;
