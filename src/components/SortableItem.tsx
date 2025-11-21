import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent } from '@/components/ui/card';
import { GripVertical } from 'lucide-react';

interface SortableItemProps {
  id: string;
  data: any; // The actual resume item data
}

const SortableItem: React.FC<SortableItemProps> = ({ id, data }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  // A simple way to display the object data for review
  const renderContent = () => {
    if (!data) return null;
    
    // Handle profile fields specially - no header needed since sections have headers
    if (data.type === 'profile-field') {
      return (
        <div className="text-xs space-y-1">
          <div className="text-sm">{data.value}</div>
          {data.description && (
            <div className="text-xs text-muted-foreground italic">{data.description}</div>
          )}
        </div>
      );
    }
    
    // Handle regular resume items
    const displayFields = ['heading', 'title', 'company', 'degree', 'school', 'name', 'year', 'description'];
    const fieldsToShow = displayFields.filter(field => data[field]);
    
    return (
      <div className="text-xs space-y-1">
        {fieldsToShow.slice(0, 3).map(key => {
          const value = data[key];
          if (!value) return null;
          return (
            <div key={key}>
              <span className="font-semibold capitalize">{key === 'heading' ? 'Title' : key}: </span>
              <span>{String(value).length > 50 ? String(value).substring(0, 50) + '...' : String(value)}</span>
            </div>
          );
        })}
        {fieldsToShow.length > 3 && (
          <div className="text-muted-foreground italic">+{fieldsToShow.length - 3} more fields</div>
        )}
      </div>
    );
  };

  return (
    <Card ref={setNodeRef} style={style} className="mb-2 bg-background touch-none">
      <CardContent className="p-3 flex items-center gap-2">
        <div {...attributes} {...listeners} className="cursor-grab p-1">
          <GripVertical size={16} className="text-muted-foreground" />
        </div>
        <div className="flex-1">{renderContent()}</div>
      </CardContent>
    </Card>
  );
};

export default SortableItem;
