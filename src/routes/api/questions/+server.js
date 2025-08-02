import { json } from '@sveltejs/kit';
import { connectToDatabase } from '$lib/server/db';

// Get questions with optional category filter
export async function GET({ url }) {
    try {
        const category = url.searchParams.get('category');
        const difficulty = url.searchParams.get('difficulty');
        const db = await connectToDatabase();
        
        // Build query based on filters
        let query = {};
        if (category) {
            query.categories = category;
        }
        if (difficulty) {
            query.difficulty = difficulty;
        }
        
        const questions = await db.collection('questions')
            .find(query)
            .sort({ createdAt: -1 }) // Sort by newest first
            .toArray();
            
        return json(questions);
    } catch (error) {
        console.error('Error fetching questions:', error);
        return json(
            { error: 'Failed to fetch questions', details: error.message },
            { status: 500 }
        );
    }
}

// Add a new question
export async function POST({ request }) {
    try {
        const question = await request.json();
        
        // Validate required fields
        if (!question.text || !question.choices || !question.explanation) {
            return json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }
        
        // Validate choices array
        if (!Array.isArray(question.choices) || question.choices.length < 2) {
            return json(
                { error: 'At least two choices are required' },
                { status: 400 }
            );
        }
        
        // Validate correct answer
        if (typeof question.correctAnswer !== 'number' || 
            question.correctAnswer < 0 || 
            question.correctAnswer >= question.choices.length) {
            return json(
                { error: 'Invalid correct answer index' },
                { status: 400 }
            );
        }
        
        // Add timestamp
        question.createdAt = new Date();
        
        const db = await connectToDatabase();
        const result = await db.collection('questions').insertOne(question);
        
        return json({ 
            success: true,
            id: result.insertedId,
            message: 'Question added successfully'
        });
    } catch (error) {
        console.error('Error adding question:', error);
        return json(
            { error: 'Failed to add question', details: error.message },
            { status: 500 }
        );
    }
}

// Update a question
export async function PUT({ params, request }) {
    try {
        const { id } = params;
        const updates = await request.json();
        
        // Validate required fields
        if (!updates.text || !updates.choices || !updates.explanation) {
            return json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }
        
        const db = await connectToDatabase();
        
        // Add update timestamp
        updates.updatedAt = new Date();
        
        const result = await db.collection('questions').updateOne(
            { _id: id },
            { $set: updates }
        );
        
        if (result.matchedCount === 0) {
            return json(
                { error: 'Question not found' },
                { status: 404 }
            );
        }
        
        return json({ 
            success: true,
            message: 'Question updated successfully'
        });
    } catch (error) {
        console.error('Error updating question:', error);
        return json(
            { error: 'Failed to update question', details: error.message },
            { status: 500 }
        );
    }
}

// Delete a question
export async function DELETE({ params }) {
    try {
        const { id } = params;
        const db = await connectToDatabase();
        
        const result = await db.collection('questions').deleteOne({ _id: id });
        
        if (result.deletedCount === 0) {
            return json(
                { error: 'Question not found' },
                { status: 404 }
            );
        }
        
        return json({ 
            success: true,
            message: 'Question deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting question:', error);
        return json(
            { error: 'Failed to delete question', details: error.message },
            { status: 500 }
        );
    }
}