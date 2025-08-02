import { writable } from 'svelte/store';

export const categories = writable([]);
export const questions = writable([]);

// Function to load categories from the server
export async function loadCategories() {
  try {
    const response = await fetch('/api/categories');
    if (response.ok) {
      const data = await response.json();
      categories.set(data);
      return data;
    }
  } catch (error) {
    console.error('Error loading categories:', error);
  }
  return [];
}

// Function to load questions from the server
export async function loadQuestions(category = null) {
  try {
    const url = category 
      ? `/api/questions?category=${encodeURIComponent(category)}`
      : '/api/questions';
    
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      // Convert single category to array if needed
      const processedData = data.map(q => {
        if (typeof q.category === 'string' && !q.categories) {
          return {...q, categories: [q.category]};
        }
        return q;
      });
      questions.set(processedData);
      return processedData;
    }
  } catch (error) {
    console.error('Error loading questions:', error);
  }
  return [];
}