import React, { useState, useRef, useEffect } from 'react';
import { useReadOnly } from './CVView';

interface InlineEditProps {
  value: string;
  onSave: (val: string) => void;
  placeholder?: string;
  inputClassName?: string;
  textClassName?: string;
  inputType?: 'input' | 'textarea';
  multiline?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  renderDisplay?: (val: string) => React.ReactNode;
  editing: boolean;
  onRequestEdit: () => void;
  onCancelEdit?: () => void;
  autoGrow?: boolean; 
}

const InlineEdit: React.FC<InlineEditProps> = ({
  value,
  onSave,
  placeholder = '',
  inputClassName = '',
  textClassName = '',
  inputType = 'input',
  multiline = false,
  disabled = false,
  autoFocus = false,
  renderDisplay,
  editing,
  onRequestEdit,
  onCancelEdit,
  autoGrow = false, 
}) => {
  const isReadOnly = useReadOnly();
  const [inputValue, setInputValue] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const textareaWrapperRef = useRef<HTMLDivElement | null>(null);
  const hiddenDivRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value, editing]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editing]);

  useEffect(() => {
    if (autoGrow && editing && inputType === 'textarea' && hiddenDivRef.current && inputRef.current) {
      hiddenDivRef.current.innerText = inputValue + '\n'; 
      
      const textarea = inputRef.current as HTMLTextAreaElement;
      textarea.style.height = 'auto';
      textarea.style.height = `${hiddenDivRef.current.scrollHeight}px`;
    }
  }, [inputValue, editing, autoGrow, inputType]);

  const handleSave = () => {
    if (inputValue !== value) {
      onSave(inputValue);
    }
    if (onCancelEdit) onCancelEdit();
  };

  const handleCancel = () => {
    setInputValue(value);
    if (onCancelEdit) onCancelEdit();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (!multiline || (inputType === 'input'))) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  if (editing && !disabled && !isReadOnly) {
    if (inputType === 'textarea' || multiline) {
      return autoGrow ? (
        <div className="relative" ref={textareaWrapperRef}>
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={inputValue}
            onChange={handleInput}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={`w-full resize-none overflow-hidden bg-muted border border-border rounded px-2 py-1 outline-none focus:ring-2 focus:ring-primary ${inputClassName}`}
            rows={1}
          />
          <div
            ref={hiddenDivRef}
            className="absolute top-0 left-0 invisible whitespace-pre-wrap px-2 py-1"
            style={{ 
              width: '100%', 
              fontFamily: 'inherit',
              fontSize: 'inherit',
              lineHeight: 'inherit'
            }}
          ></div>
        </div>
      ) : (
        <textarea
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          value={inputValue}
          onChange={handleInput}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={
            `bg-muted border border-border rounded px-2 py-1 outline-none focus:ring-2 focus:ring-primary ${inputClassName}`
          }
          rows={4}
        />
      );
    }
    return (
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        value={inputValue}
        onChange={handleInput}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={
          `bg-muted border border-border rounded px-2 py-1 outline-none focus:ring-2 focus:ring-primary ${inputClassName}`
        }
        type="text"
      />
    );
  }

  return (
    <span
      className={`${textClassName} px-2 py-1 rounded${isReadOnly ? '' : ' cursor-pointer hover:bg-muted/80'}`}
      onClick={() => !disabled && !isReadOnly && onRequestEdit()}
      tabIndex={isReadOnly ? -1 : 0}
      onKeyDown={e => {
        if ((e.key === 'Enter' || e.key === ' ') && !disabled && !isReadOnly) onRequestEdit();
      }}
      role={isReadOnly ? undefined : "button"}
      aria-label={isReadOnly ? undefined : "Edit field"}
    >
      {renderDisplay ? renderDisplay(value) : (value || <span className="text-muted-foreground">{placeholder}</span>)}
    </span>
  );
};

export default InlineEdit;
