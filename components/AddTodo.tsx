import React, { useState } from 'react';
import { Category, Priority } from '../types';

interface AddTodoProps {
  onAdd: (text: string, category: Category, priority: Priority, dueDate: string) => void;
}

const AddTodo: React.FC<AddTodoProps> = ({ onAdd }) => {
  const [text, setText] = useState('');
  const [category, setCategory] = useState<Category>(Category.PERSONAL);
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [dueDate, setDueDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isListening, setIsListening] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onAdd(text, category, priority, dueDate);
      setText('');
      setPriority(Priority.MEDIUM);
    }
  };

  const startVoiceCommand = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
        alert("Voice commands not supported in this browser. Try Chrome!");
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    setIsListening(true);

    recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        const lowerTranscript = transcript.toLowerCase();
        
        if (lowerTranscript.startsWith("add ")) {
            const taskText = transcript.substring(4); // Remove "add "
            setText(taskText.charAt(0).toUpperCase() + taskText.slice(1));
            // Default to Work (Daily) for voice tasks
            setCategory(Category.WORK_DAILY);
            setPriority(Priority.MEDIUM);
        } else {
            setText(transcript);
        }
        setIsListening(false);
    };

    recognition.onerror = () => {
        setIsListening(false);
    };

    recognition.onend = () => {
        setIsListening(false);
    };

    recognition.start();
  };

  return (
    <form onSubmit={handleSubmit} className="relative z-10 w-full flex flex-col gap-5 bg-neu-base">
      
      {/* Input */}
      <div className="relative flex items-center gap-3">
        <div className="relative flex-1">
            <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={isListening ? "Listening..." : "What needs to be done?"}
            className="w-full bg-neu-base text-neu-text placeholder-opacity-50 text-base px-5 py-4 rounded-xl outline-none shadow-neu-inset transition-all duration-300 focus:text-neu-accent"
            />
        </div>
        <button
            type="button"
            onClick={startVoiceCommand}
            className={`
                w-14 h-14 rounded-xl flex items-center justify-center text-xl transition-all duration-300
                ${isListening 
                    ? 'shadow-neu-pressed text-red-500 animate-pulse' 
                    : 'shadow-neu-flat text-neu-text hover:text-neu-accent active:shadow-neu-pressed'
                }
            `}
            title="Say 'Add [Task]'"
        >
            <i className={`fas ${isListening ? 'fa-microphone-slash' : 'fa-microphone'}`}></i>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Category Select */}
        <div className="relative">
             <label className="text-[11px] uppercase font-bold opacity-50 ml-2 mb-2 block">Category</label>
            <div className="relative">
                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full appearance-none bg-neu-base text-sm font-semibold text-neu-text py-4 px-5 rounded-xl shadow-neu-flat outline-none cursor-pointer active:shadow-neu-pressed transition-all border-none"
                >
                    {Object.values(Category).map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
                <div className="absolute right-5 top-1/2 transform -translate-y-1/2 pointer-events-none opacity-50">
                    <i className="fas fa-chevron-down text-sm"></i>
                </div>
            </div>
        </div>

        {/* Due Date */}
        <div>
            <label className="text-[11px] uppercase font-bold opacity-50 ml-2 mb-2 block">Due Date</label>
            <input 
                type="date" 
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-neu-base text-sm font-semibold text-neu-text py-4 px-5 rounded-xl shadow-neu-flat outline-none cursor-pointer active:shadow-neu-pressed transition-all min-h-[56px]"
            />
        </div>
      </div>

      {/* Priority Segmented Control */}
      <div>
        <label className="text-[11px] uppercase font-bold opacity-50 ml-2 mb-2 block">Priority</label>
        <div className="flex gap-3 md:gap-4">
            {Object.values(Priority).map((p) => (
                <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`
                        flex-1 py-3 px-2 rounded-xl text-xs md:text-sm font-bold transition-all duration-200 uppercase tracking-wide
                        ${priority === p 
                            ? 'shadow-neu-pressed text-neu-accent bg-opacity-10 bg-white' // Pressed State
                            : 'shadow-neu-flat text-neu-text opacity-50 hover:opacity-100' // Raised State
                        }
                    `}
                >
                    {p}
                </button>
            ))}
        </div>
      </div>

      {/* Add Button */}
      <button
          type="submit"
          disabled={!text.trim()}
          className={`
            w-full mt-2 py-4 rounded-xl font-bold text-sm tracking-widest uppercase transition-all duration-300
            ${text.trim() 
                ? 'text-neu-accent shadow-neu-flat hover:shadow-neu-pressed active:shadow-neu-pressed transform active:scale-95' 
                : 'text-gray-400 shadow-neu-flat cursor-not-allowed opacity-50'
            }
          `}
      >
          <i className="fas fa-plus mr-2"></i> Add Task
      </button>
    </form>
  );
};

export default AddTodo;