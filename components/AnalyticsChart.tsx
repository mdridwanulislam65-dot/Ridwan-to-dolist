import React, { useEffect, useRef } from 'react';
import { Todo, Category, Priority } from '../types';

declare const Chart: any;

interface AnalyticsChartProps {
  todos: Todo[];
  theme: 'light' | 'dark';
}

const AnalyticsChart: React.FC<AnalyticsChartProps> = ({ todos, theme }) => {
  const pieRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLCanvasElement>(null);
  const pieInstance = useRef<any>(null);
  const barInstance = useRef<any>(null);

  useEffect(() => {
    const isDark = theme === 'dark';
    const textColor = isDark ? '#e0e5ec' : '#4d4d4d';
    const borderColor = isDark ? '#1b1d21' : '#e0e5ec';
    
    // Palette for categories
    const colors = isDark 
        ? ['#29d9d5', '#818cf8', '#60a5fa', '#3b82f6', '#2563eb', '#1d4ed8', '#fbbf24'] 
        : ['#5eead4', '#a5b4fc', '#93c5fd', '#60a5fa', '#3b82f6', '#2563eb', '#fcd34d'];

    const barColors = isDark
        ? ['#ff5252', '#ffb74d', '#00e676'] 
        : ['#f87171', '#fbbf24', '#34d399'];

    // PIE CHART
    if (pieRef.current) {
        const catCounts: Record<string, number> = {};
        
        Object.values(Category).forEach(c => catCounts[c] = 0);

        todos.forEach(t => {
            if (catCounts[t.category] !== undefined) catCounts[t.category]++;
            else catCounts[t.category] = 1;
        });

        const activeLabels = Object.keys(catCounts).filter(k => catCounts[k] > 0);
        const activeData = activeLabels.map(k => catCounts[k]);

        if (pieInstance.current) pieInstance.current.destroy();

        pieInstance.current = new Chart(pieRef.current.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: activeLabels,
                datasets: [{
                    data: activeData,
                    backgroundColor: colors,
                    borderColor: borderColor,
                    borderWidth: 4,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { 
                        position: 'right', 
                        labels: { boxWidth: 10, font: { size: 9, family: 'Poppins' }, color: textColor } 
                    },
                    title: { display: true, text: 'Life Balance', font: { size: 14, family: 'Poppins' }, color: '#6d5dfc' }
                }
            }
        });
    }

    // BAR CHART
    if (barRef.current) {
        const prioCounts = {
            [Priority.HIGH]: 0,
            [Priority.MEDIUM]: 0,
            [Priority.LOW]: 0,
        };

        todos.forEach(t => {
             const p = t.priority || Priority.MEDIUM;
             if (prioCounts[p] !== undefined) prioCounts[p]++;
        });

        if (barInstance.current) barInstance.current.destroy();

        barInstance.current = new Chart(barRef.current.getContext('2d'), {
            type: 'bar',
            data: {
                labels: Object.keys(prioCounts),
                datasets: [{
                    label: 'Tasks',
                    data: Object.values(prioCounts),
                    backgroundColor: barColors,
                    borderRadius: 6,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { 
                        beginAtZero: true, 
                        grid: { display: false },
                        ticks: { color: textColor }
                    },
                    x: { 
                        grid: { display: false },
                        ticks: { color: textColor }
                    }
                },
                plugins: {
                    legend: { display: false },
                    title: { display: true, text: 'Stress Levels', font: { size: 14, family: 'Poppins' }, color: '#6d5dfc' }
                }
            }
        });
    }

    return () => {
        if (pieInstance.current) pieInstance.current.destroy();
        if (barInstance.current) barInstance.current.destroy();
    };
  }, [todos, theme]);

  return (
    <div className="flex flex-col gap-6 w-full h-full p-2">
       {todos.length === 0 ? (
           <div className="h-full flex items-center justify-center opacity-40 text-sm">Add tasks to see analytics</div>
       ) : (
           <>
               <div className="h-40 md:h-48 relative">
                   <canvas ref={pieRef}></canvas>
               </div>
               <div className="h-40 md:h-48 relative">
                   <canvas ref={barRef}></canvas>
               </div>
           </>
       )}
    </div>
  );
};

export default AnalyticsChart;
