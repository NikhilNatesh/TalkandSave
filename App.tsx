import React, { useState, useEffect } from 'react';
import { Expense, Category, Theme } from './types';
import { getSpendingInsight } from './services/geminiService';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import VoiceInputButton from './components/VoiceInputButton';

const App: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try {
      const savedExpenses = localStorage.getItem('expenses');
      if (savedExpenses) {
        return JSON.parse(savedExpenses);
      }
    } catch (error) {
      console.error("Could not parse expenses from localStorage", error);
    }
    // Return empty array if nothing in storage or parsing fails
    return [];
  });

  const [insight, setInsight] = useState<string>('');
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedTheme) return savedTheme;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  // Fetch insight when expenses change
  useEffect(() => {
    getSpendingInsight(expenses).then(setInsight);
  }, [expenses]);

  // Persist expenses and theme to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('expenses', JSON.stringify(expenses));
    } catch (error) {
      console.error("Could not save expenses to localStorage", error);
    }
  }, [expenses]);
  
  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleThemeToggle = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleNewExpense = (newExpense: { description: string; amount: number; category: Category }) => {
    setExpenses(prevExpenses => [
      {
        ...newExpense,
        id: new Date().getTime().toString(),
        date: new Date().toISOString(),
      },
      ...prevExpenses,
    ]);
  };

  // Add some styles globally. This would normally be in a CSS file.
  // We'll add it here for simplicity as new CSS files cannot be added.
  useEffect(() => {
    const styleId = 'app-dynamic-styles';
    if (document.getElementById(styleId)) return; // prevent adding multiple times
    const style = document.createElement('style');
    style.id = styleId;
    style.innerHTML = `
      :root {
        --brand-primary: #4f46e5; /* Indigo 600 */
        --brand-secondary: #ec4899; /* Pink 500 */
      }
      .dark {
        --brand-primary: #818cf8; /* Indigo 400 */
        --brand-secondary: #f472b6; /* Pink 400 */
      }
      .bg-brand-primary { background-color: var(--brand-primary); }
      .from-brand-primary { --tw-gradient-from: var(--brand-primary) !important; --tw-gradient-to: rgb(79 70 229 / 0) !important; --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to) !important; }
      .to-brand-secondary { --tw-gradient-to: var(--brand-secondary) !important; }
    `;
    document.head.appendChild(style);
  }, []);


  return (
    <div className="bg-white dark:bg-gray-950 min-h-screen text-gray-900 dark:text-gray-100 font-sans transition-colors">
      <Header theme={theme} onThemeToggle={handleThemeToggle} />
      <main className="container mx-auto p-4 pb-32">
        <Dashboard expenses={expenses} insight={insight} />
      </main>
      <VoiceInputButton onNewExpense={handleNewExpense} />
    </div>
  );
};

export default App;
