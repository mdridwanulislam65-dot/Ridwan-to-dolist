import React, { useEffect, useRef } from 'react';
import { Todo, Priority } from '../types';

declare const FullCalendar: any;

interface ProductivityCalendarProps {
  todos: Todo[];
}

const ProductivityCalendar: React.FC<ProductivityCalendarProps> = ({ todos }) => {
  const calendarRef = useRef<HTMLDivElement>(null);
  const calendarInstance = useRef<any>(null);

  useEffect(() => {
    if (!calendarRef.current) return;

    // Detect mobile
    const isMobile = window.innerWidth < 768;

    // Map todos to FullCalendar events
    const events = todos.map(todo => {
        const dateStr = todo.dueDate || new Date(todo.createdAt).toISOString().split('T')[0];
        
        let color = '#34d399'; // Low (Green)
        if (todo.priority === Priority.MEDIUM) color = '#fbbf24'; // Orange
        if (todo.priority === Priority.HIGH) color = '#f87171'; // Red

        if (todo.completed) {
            color = '#d1d5db'; // Greyed out if done
        }

        return {
            title: todo.text,
            start: dateStr,
            allDay: true,
            backgroundColor: color,
            borderColor: 'transparent',
            textColor: todo.completed ? '#6b7280' : '#ffffff',
            classNames: todo.completed ? ['opacity-50', 'line-through'] : []
        };
    });

    calendarInstance.current = new FullCalendar.Calendar(calendarRef.current, {
      initialView: isMobile ? 'listWeek' : 'dayGridMonth',
      headerToolbar: {
        left: isMobile ? 'prev,next' : 'title',
        center: isMobile ? 'title' : '',
        right: isMobile ? '' : 'dayGridMonth,listWeek prev,next'
      },
      events: events,
      height: 'auto',
      contentHeight: isMobile ? 350 : 500,
      aspectRatio: isMobile ? 0.8 : 1.35,
      eventDisplay: 'block',
      views: {
        listWeek: { buttonText: 'list' },
        dayGridMonth: { buttonText: 'month' }
      },
      eventDidMount: function(info: any) {
        info.el.title = info.event.title;
      },
      windowResize: function(view: any) {
        if (window.innerWidth < 768) {
            calendarInstance.current.changeView('listWeek');
        } else {
            calendarInstance.current.changeView('dayGridMonth');
        }
      }
    });

    calendarInstance.current.render();

    return () => {
      if (calendarInstance.current) {
        calendarInstance.current.destroy();
      }
    };
  }, [todos]);

  return (
    <div ref={calendarRef} className="w-full p-2 text-xs md:text-sm font-sans"></div>
  );
};

export default ProductivityCalendar;
