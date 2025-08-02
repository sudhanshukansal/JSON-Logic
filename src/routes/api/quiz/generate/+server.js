import { json } from '@sveltejs/kit';
import { connectToDatabase } from '$lib/server/db';

export async function GET({ url }) {
  try {
    const category = url.searchParams.get('category');
    const difficulty = url.searchParams.get('difficulty');
    const count = parseInt(url.searchParams.get('count') || '10', 10);
    
    if (!category) {
      return json({ error: 'Category is required' }, { status: 400 });
    }

    const db = await connectToDatabase();
    
    // Build query based on category and optional difficulty
    const query = { categories: category };
    if (difficulty) {
      query.difficulty = difficulty;
    }
    
    // Fetch questions matching the criteria
    const questions = await db.collection('questions')
      .find(query)
      .toArray();
    
    // If no questions found for the category, return an error
    if (!questions || questions.length === 0) {
      return json({ 
        error: `No questions found for category: ${category}${difficulty ? ` and difficulty: ${difficulty}` : ''}` 
      }, { status: 404 });
    }
    
    // Randomly select questions with Fisher-Yates shuffle
    const shuffleArray = (array) => {
      for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
      }
      return array;
    };
    
    // Select questions ensuring a good mix of difficulties if no specific difficulty requested
    let selected;
    if (!difficulty && questions.length > count) {
      // Group questions by difficulty
      const grouped = questions.reduce((acc, q) => {
        acc[q.difficulty] = acc[q.difficulty] || [];
        acc[q.difficulty].push(q);
        return acc;
      }, {});
      
      // Calculate number of questions to take from each difficulty
      const perDifficulty = Math.floor(count / 3);
      const remainder = count % 3;
      
      selected = [
        ...shuffleArray(grouped['Beginner'] || []).slice(0, perDifficulty + remainder),
        ...shuffleArray(grouped['Intermediate'] || []).slice(0, perDifficulty),
        ...shuffleArray(grouped['Advanced'] || []).slice(0, perDifficulty)
      ];
      
      // If we don't have enough questions from some difficulties, fill with others
      if (selected.length < count) {
        const remaining = shuffleArray(questions)
          .filter(q => !selected.includes(q))
          .slice(0, count - selected.length);
        selected = [...selected, ...remaining];
      }
      
      selected = shuffleArray(selected);
    } else {
      // If difficulty specified or not enough questions, just shuffle and take required count
      selected = shuffleArray(questions).slice(0, Math.min(count, questions.length));
    }
    
    return json({
      questions: selected,
      total: selected.length,
      category,
      difficulty: difficulty || 'mixed'
    });
  } catch (error) {
    console.error('Error generating quiz:', error);
    return json({ 
      error: 'Failed to generate quiz',
      details: error.message 
    }, { status: 500 });
  }
}