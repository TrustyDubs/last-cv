import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { cn } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import SortableItem from './SortableItem';

interface DroppableColumnProps {
  id: string;
  title: string;
  items: any[];
}

const DroppableColumn: React.FC<DroppableColumnProps> = ({ id, title, items }) => {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <Card
      ref={setNodeRef}
      className={cn(
        'flex-1 flex flex-col min-h-[200px] bg-muted/20 transition-colors',
        isOver ? 'bg-muted/50' : ''
      )}
    >
      <CardHeader className="p-4">
        <CardTitle className="text-center text-lg font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-2 p-2 overflow-y-auto">
        <SortableContext items={items.map(item => item.id)} strategy={verticalListSortingStrategy}>
          {items.map(item => (
            <SortableItem key={item.id} id={item.id} data={item} />
          ))}
        </SortableContext>
      </CardContent>
    </Card>
  );
};

export default DroppableColumn;
