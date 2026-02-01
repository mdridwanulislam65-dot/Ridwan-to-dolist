import { useState, useEffect } from 'react';
import { Todo } from '../types';
import { db } from '../services/firebase';

const LOCAL_STORAGE_KEY = 'ridwan-dashboard-todos';

export function useTodos(initialValue: Todo[]) {
  // Initialize from LocalStorage first for instant load
  const [todos, setTodos] = useState<Todo[]>(() => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const item = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const [isCloudEnabled, setIsCloudEnabled] = useState(false);

  // 1. Sync with LocalStorage (Persistence)
  useEffect(() => {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  // 2. Listen for changes in other tabs (Local Sync)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === LOCAL_STORAGE_KEY && e.newValue) {
        setTodos(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // 3. Sync with Firebase (Cloud Sync)
  useEffect(() => {
    if (!db) return;

    setIsCloudEnabled(true);
    const todosRef = db.ref('todos');

    // Subscribe to cloud changes
    const unsubscribe = todosRef.on('value', (snapshot: any) => {
      const data = snapshot.val();
      if (data) {
        // Firebase returns object keys, convert back to array
        const loadedTodos = Array.isArray(data) ? data : Object.values(data);
        // We trust the cloud as the source of truth if it exists
        setTodos(loadedTodos as Todo[]);
      } else {
        // If cloud is empty but we have local data, initialize cloud
        // (Optional: be careful not to overwrite cloud if it was intentionally empty)
      }
    });

    return () => {
      todosRef.off('value', unsubscribe);
    };
  }, []);

  // Wrapper to update state + push to cloud
  const updateTodos = (action: React.SetStateAction<Todo[]>) => {
    // Calculate new state locally first
    let newTodos: Todo[] = [];
    if (typeof action === 'function') {
      newTodos = action(todos);
    } else {
      newTodos = action;
    }

    // Update Local
    setTodos(newTodos);

    // Update Cloud
    if (db) {
      db.ref('todos').set(newTodos).catch((err: any) => console.error("Sync failed", err));
    }
  };

  return [todos, updateTodos, isCloudEnabled] as const;
}
