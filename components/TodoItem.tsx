import React, { useState } from 'react';
import { Todo, Category, Priority } from '../types';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({ todo, onToggle, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = () => {
    setIsDeleting(true);
    setTimeout(() => {
      onDelete(todo.id);
    }, 400);
  };

  const getCategoryColor = (c: Category) => {
    if (c.startsWith('Work')) return 'bg-blue-100 text-blue-600';
    switch (c) {
      case Category.PERSONAL: return 'bg-teal-100 text-teal-600';
      case Category.RELIGIOUS: return 'bg-indigo-100 text-indigo-600';
      case Category.LEARNING: return 'bg-yellow-100 text-yellow-600';
      default: return 'bg-gray-200 text-gray-600';
    }
  };

  const getPriorityStyle = (p: Priority, completed: boolean) => {
      let baseStyle = '';
      switch (p) {
          case Priority.HIGH: 
            baseStyle = 'border-l-4 border-red-400';
            if (!completed) baseStyle += ' animate-pulse-red';
            break;
          case Priority.MEDIUM: baseStyle = 'border-l-4 border-orange-400'; break;
          case Priority.LOW: baseStyle = 'border-l-4 border-green-400'; break;
      }
      return baseStyle;
  };

  const getPriorityBadge = (p: Priority) => {
    switch (p) {
        case Priority.HIGH: return 'text-red-400';
        case Priority.MEDIUM: return 'text-orange-400';
        case Priority.LOW: return 'text-green-400';
    }
  };

  return (
    <div 
      className={`
        flex items-center justify-between p-4 mb-4 rounded-xl bg-neu-base shadow-neu-flat
        transition-all duration-300 transform
        ${isDeleting ? 'animate-fade-out' : 'animate-slide-in'}
        hover:translate-y-[-2px]
        ${getPriorityStyle(todo.priority, todo.completed)}
      `}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        
        {/* Checkbox */}
        <button
          onClick={() => onToggle(todo.id)}
          className={`
            min-w-[1.5rem] h-6 rounded-md flex items-center justify-center transition-all duration-300
            ${todo.completed 
              ? 'shadow-neu-pressed text-neu-accent' 
              : 'shadow-neu-flat text-transparent hover:text-gray-300'
            }
          `}
        >
          <i className="fas fa-check text-xs"></i>
        </button>

        {/* Text content */}
        <div className="flex flex-col flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
             <span className={`text-[10px] w-fit px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${getCategoryColor(todo.category)}`}>
                {todo.category}
             </span>
             <span className={`text-[10px] font-bold uppercase tracking-wider ${getPriorityBadge(todo.priority)}`}>
                 {todo.priority}
             </span>
          </div>
          <span 
            className={`
              text-sm font-medium truncate transition-all duration-300
              ${todo.completed ? 'text-gray-400 line-through' : 'text-neu-text'}
            `}
          >
            {todo.text}
          </span>
          <div className="flex items-center gap-2 mt-1">
             <i className="far fa-calendar text-[10px] text-gray-400"></i>
             <span className="text-[10px] text-gray-400">{todo.dueDate || 'No Date'}</span>
          </div>
        </div>
      </div>

      {/* Delete Button */}
      <button
        onClick={handleDelete}
        className="
          w-8 h-8 ml-2 rounded-full flex items-center justify-center text-gray-400 
          shadow-neu-flat transition-all duration-200
          hover:text-red-500 hover:shadow-neu-pressed active:scale-95
        "
      >
        <i className="fas fa-trash-alt text-xs"></i>
      </button>
    </div>
  );
};

export default TodoItem;