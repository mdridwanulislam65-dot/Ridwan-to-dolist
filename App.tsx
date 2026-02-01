import React, { useState, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTodos } from './hooks/useTodos';
import { getDailyQuote } from './services/geminiService'; // Import Gemini Service
import AddTodo from './components/AddTodo';
import TodoItem from './components/TodoItem';
import AnalyticsChart from './components/AnalyticsChart';
import ProductivityCalendar from './components/ProductivityCalendar';
import { Todo, Category, Priority } from './types';

// Declare confetti global
declare const confetti: any;

const App: React.FC = () => {
  // Replaced simple localStorage with smart sync hook
  const [todos, setTodos, isCloudSync] = useTodos([]); 
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('ridwan-theme', 'light');
  const [greeting, setGreeting] = useState<{text: string, icon: string}>({ text: 'Hello', icon: '👋' });
  const [quote, setQuote] = useState<string>("Loading inspiration..."); // State for Quote
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  
  // Theme Effect
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    // Update meta theme color
    const metaThemeColor = document.querySelector("meta[name='theme-color']");
    if (metaThemeColor) {
        metaThemeColor.setAttribute('content', theme === 'dark' ? '#1b1d21' : '#e0e5ec');
    }
  }, [theme]);

  // Greeting & Quote Effect
  useEffect(() => {
    // Smart Greeting Logic
    const updateGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) {
            setGreeting({ text: "Good Morning!", icon: "🌅" });
        } else if (hour < 18) {
            setGreeting({ text: "Good Afternoon!", icon: "☀️" });
        } else {
            setGreeting({ text: "Good Evening!", icon: "🌙" });
        }
    };
    updateGreeting();
    const interval = setInterval(updateGreeting, 60000); 

    // Fetch Gemini Quote
    const fetchQuote = async () => {
        const q = await getDailyQuote();
        setQuote(q);
    };
    fetchQuote();

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = () => {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult: any) => {
            setDeferredPrompt(null);
        });
    }
  };

  const addTodo = (text: string, category: Category, priority: Priority, dueDate: string) => {
    const newTodo: Todo = {
      id: Date.now().toString(),
      text,
      completed: false,
      category,
      priority,
      dueDate,
      createdAt: Date.now(),
    };
    setTodos((prev) => [newTodo, ...prev]);
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) => {
      const updated = prev.map((todo) => {
        if (todo.id === id) {
            const isNowCompleted = !todo.completed;
            if (isNowCompleted) {
                // Celebration Logic
                if (todo.priority === Priority.HIGH) {
                    // Massive fireworks
                    const duration = 3 * 1000;
                    const end = Date.now() + duration;
                    (function frame() {
                        confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#6d5dfc', '#ff4757'] });
                        confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#6d5dfc', '#ff4757'] });
                        if (Date.now() < end) requestAnimationFrame(frame);
                    }());
                } else {
                    // Simple burst
                    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ['#6d5dfc', '#34d399'] });
                }
            }
            return { ...todo, completed: isNowCompleted };
        }
        return todo;
      });
      return updated;
    });
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  // Sort: High Priority First
  const priorityWeight = { [Priority.HIGH]: 3, [Priority.MEDIUM]: 2, [Priority.LOW]: 1 };
  
  const sortedTodos = [...todos].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const pA = a.priority ? priorityWeight[a.priority] : 2;
      const pB = b.priority ? priorityWeight[b.priority] : 2;
      if (pA !== pB) return pB - pA;
      return b.createdAt - a.createdAt;
  });

  const calculateProgress = (categories: Category[]) => {
      const catTodos = todos.filter(t => categories.includes(t.category));
      if (catTodos.length === 0) return 0;
      let totalPoints = 0;
      let earnedPoints = 0;
      catTodos.forEach(t => {
          const weight = priorityWeight[t.priority] || 1;
          totalPoints += weight;
          if (t.completed) earnedPoints += weight;
      });
      return totalPoints === 0 ? 0 : Math.round((earnedPoints / totalPoints) * 100);
  };

  const toggleTheme = () => {
      setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const workCategories = [Category.WORK_DAILY, Category.WORK_WEEKLY, Category.WORK_MONTHLY, Category.WORK_YEARLY];

  return (
    <div className={`min-h-screen transition-colors duration-500 p-4 pb-24 md:p-8 font-sans text-neu-text selection:bg-neu-accent selection:text-white ${theme === 'light' ? 'bg-gradient-to-br from-[#e0e5ec] to-[#d1d9e6]' : 'bg-[#1b1d21]'}`}>
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center bg-neu-base rounded-3xl shadow-neu-flat p-6 md:p-8 relative overflow-hidden transition-all duration-300">
            <div className="relative z-10 text-center md:text-left w-full md:w-auto">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-neu-text flex flex-col md:block gap-2">
                    <span className="text-4xl mr-2">{greeting.icon}</span>
                    {greeting.text}
                </h1>
                <div className="flex flex-col items-center md:items-start gap-1 mt-2">
                    {/* Gemini Quote */}
                    <p className="text-sm font-medium italic text-neu-accent opacity-90 max-w-md">
                        "{quote}"
                    </p>
                    
                    {/* Cloud Status Indicator */}
                    {isCloudSync && (
                      <span className="flex items-center gap-1 text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold mt-2">
                        <i className="fas fa-cloud"></i> Synced
                      </span>
                    )}
                </div>
            </div>
            
            <div className="mt-6 md:mt-0 flex items-center gap-4 w-full md:w-auto justify-center md:justify-end">
                {/* Install Button (Mobile/PWA) */}
                {deferredPrompt && (
                  <button
                    onClick={handleInstallClick}
                    className="h-12 px-6 rounded-2xl bg-neu-base shadow-neu-flat flex items-center justify-center text-neu-text font-bold text-sm hover:text-neu-accent active:shadow-neu-pressed transition-all"
                  >
                    <i className="fas fa-download mr-2"></i> Install App
                  </button>
                )}

                {/* GitHub Link */}
                <a
                    href="https://github.com/mdridwanulislam65-dot/my-todo-app.git"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 rounded-full bg-neu-base shadow-neu-flat flex items-center justify-center text-neu-text hover:text-neu-accent active:shadow-neu-pressed transition-all"
                    aria-label="View Source on GitHub"
                >
                    <i className="fab fa-github text-lg"></i>
                </a>

                {/* Theme Toggle */}
                <button 
                    onClick={toggleTheme}
                    className="w-12 h-12 rounded-full bg-neu-base shadow-neu-flat flex items-center justify-center text-neu-text hover:text-neu-accent active:shadow-neu-pressed transition-all"
                    aria-label="Toggle Theme"
                >
                    <i className={`fas ${theme === 'light' ? 'fa-moon' : 'fa-sun'} text-lg`}></i>
                </button>

                <div className="flex gap-4">
                    <div className="flex-1 md:flex-none text-center px-4 py-3 rounded-2xl shadow-neu-inset min-w-[80px]">
                        <span className="block text-[10px] uppercase opacity-50 font-bold">Pending</span>
                        <span className="text-xl font-bold text-red-400">{todos.filter(t => !t.completed).length}</span>
                    </div>
                    <div className="flex-1 md:flex-none text-center px-4 py-3 rounded-2xl shadow-neu-inset min-w-[80px]">
                        <span className="block text-[10px] uppercase opacity-50 font-bold">Done</span>
                        <span className="text-xl font-bold text-green-500">{todos.filter(t => t.completed).length}</span>
                    </div>
                </div>
            </div>
        </header>

        {/* My Growth Progress Section - Stacks on mobile */}
        <section className="bg-neu-base rounded-3xl shadow-neu-flat p-6 md:p-8 transition-all duration-300">
            <h2 className="text-lg md:text-xl font-bold mb-6 text-neu-text flex items-center gap-2">
                <i className="fas fa-chart-line text-neu-accent"></i> My Growth Progress
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {[
                    { cats: workCategories, color: 'blue', label: 'Work (All)' },
                    { cats: [Category.LEARNING], color: 'yellow', label: 'Skills' },
                    { cats: [Category.RELIGIOUS], color: 'indigo', label: 'Spiritual' },
                    { cats: [Category.PERSONAL], color: 'teal', label: 'Life' }
                ].map((item, idx) => {
                    const progress = calculateProgress(item.cats);
                    return (
                        <div key={idx} className="bg-neu-base p-3 md:p-4 rounded-2xl shadow-neu-flat relative overflow-hidden group hover:shadow-neu-pressed transition-all duration-300">
                            <div className="flex flex-col justify-between items-start mb-2 h-12">
                                <span className={`text-[10px] md:text-xs font-bold text-${item.color}-500 uppercase truncate w-full`}>{item.label}</span>
                                <span className="text-base md:text-lg font-bold opacity-70">{progress}%</span>
                            </div>
                            <div className="h-2 md:h-3 w-full bg-neu-base rounded-full shadow-neu-inset overflow-hidden">
                                <div 
                                    className={`h-full bg-${item.color}-400 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(255,255,255,0.3)]`} 
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>

        {/* Main Grid - Mobile Optimization: Min height increased */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
            <div className="lg:col-span-2 bg-neu-base rounded-3xl shadow-neu-flat p-5 md:p-8 flex flex-col relative transition-all duration-300 h-[65vh] lg:h-auto lg:min-h-[500px]">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg md:text-xl font-bold text-neu-text flex items-center gap-2">
                        <i className="fas fa-list-ul text-neu-accent"></i> Tasks
                    </h2>
                    {/* Add Button visible here only on large screens */}
                </div>
                
                <div className="hidden lg:block mb-6 p-1">
                    <div className="bg-neu-base p-6 rounded-3xl shadow-neu-flat">
                         <AddTodo onAdd={addTodo} />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin mt-2 pb-2 lg:pb-0">
                    {sortedTodos.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center opacity-40 py-10">
                            <i className="fas fa-clipboard-list text-6xl mb-4 opacity-50"></i>
                            <p className="text-sm">No tasks yet.</p>
                            <p className="text-xs">Tap + or say "Add Task"!</p>
                        </div>
                    ) : (
                        sortedTodos.map((todo) => (
                            <TodoItem
                                key={todo.id}
                                todo={todo}
                                onToggle={toggleTodo}
                                onDelete={deleteTodo}
                            />
                        ))
                    )}
                </div>
            </div>

            <div className="lg:col-span-1 bg-neu-base rounded-3xl shadow-neu-flat p-5 md:p-8 flex flex-col min-h-[400px] transition-all duration-300">
                <h2 className="text-lg md:text-xl font-bold mb-6 text-neu-text flex items-center gap-2">
                    <i className="fas fa-chart-pie text-neu-accent"></i> Insight
                </h2>
                <div className="flex-1">
                    <AnalyticsChart todos={todos} theme={theme} />
                </div>
            </div>
        </div>

        {/* Calendar */}
        <div className="bg-neu-base rounded-3xl shadow-neu-flat p-5 md:p-8 mb-8 transition-all duration-300">
            <h2 className="text-lg md:text-xl font-bold mb-6 text-neu-text flex items-center gap-2">
                <i className="fas fa-calendar-alt text-neu-accent"></i> Schedule
            </h2>
            <div className="bg-neu-base rounded-2xl p-2 md:p-4 shadow-neu-inset">
                <ProductivityCalendar todos={todos} />
            </div>
        </div>

        {/* Footer */}
        <footer className="text-center py-6 opacity-60 text-sm font-medium">
             <p className="mb-2">Designed with <i className="fas fa-heart text-red-400 mx-1"></i> by Ridwan</p>
             <a 
                href="https://github.com/mdridwanulislam65-dot/my-todo-app.git" 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:text-neu-accent transition-colors flex items-center justify-center gap-2"
             >
                <i className="fab fa-github"></i>
                View Source Code
             </a>
        </footer>
      </div>

      {/* FAB - Only on Mobile */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="lg:hidden fixed bottom-6 right-6 w-16 h-16 rounded-full bg-neu-base text-neu-accent shadow-neu-flat flex items-center justify-center z-40 active:scale-90 transition-transform duration-200 border-2 border-white/10"
      >
        <i className="fas fa-plus text-2xl"></i>
      </button>

      {/* Mobile Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 sm:p-6 animate-fade-in">
            <div 
                className="w-full max-w-lg bg-neu-base rounded-3xl shadow-2xl p-6 relative animate-slide-in transform transition-all"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-neu-text">New Task</h2>
                    <button 
                        onClick={() => setIsModalOpen(false)}
                        className="w-10 h-10 rounded-full shadow-neu-flat flex items-center justify-center opacity-60 hover:text-red-500 active:shadow-neu-pressed transition-all"
                    >
                        <i className="fas fa-times"></i>
                    </button>
                </div>
                
                <AddTodo onAdd={(...args) => {
                    addTodo(...args);
                    setIsModalOpen(false);
                }} />
            </div>
        </div>
      )}
    </div>
  );
};

export default App;