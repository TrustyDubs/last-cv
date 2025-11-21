import React, { useRef, useEffect, useState } from 'react';

interface InlineFileEditProps {
  value: File | null;
  onSave: (file: File | null) => void;
  placeholder?: string;
  inputClassName?: string;
  textClassName?: string;
  editing: boolean;
  onRequestEdit: () => void;
  onCancelEdit?: () => void;
  renderDisplay?: (file: File | null) => React.ReactNode;
  accept?: string;
}

const InlineFileEdit: React.FC<InlineFileEditProps> = ({
  value,
  onSave,
  placeholder = '',
  inputClassName = '',
  textClassName = '',
  editing,
  onRequestEdit,
  onCancelEdit,
  renderDisplay,
  accept,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(value);

  useEffect(() => {
    setSelectedFile(value);
  }, [value, editing]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0] ? e.target.files[0] : null;
    setSelectedFile(file);
    if (file) {
      onSave(file);
    }
    if (onCancelEdit) onCancelEdit();
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className={`bg-muted border border-border rounded px-2 py-1 outline-none focus:ring-2 focus:ring-primary ${inputClassName}`}
        onChange={handleChange}
        onBlur={onCancelEdit}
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
      aria-label="Edit file field"
    >
      {renderDisplay ? renderDisplay(selectedFile) : (selectedFile ? selectedFile.name : <span className="text-muted-foreground">{placeholder}</span>)}
    </span>
  );
};

export default InlineFileEdit;
