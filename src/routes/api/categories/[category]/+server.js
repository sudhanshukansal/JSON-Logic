import { json } from '@sveltejs/kit';
import { connectToDatabase } from '$lib/server/db';

// Update a category
export async function PUT({ params, request }) {
  try {
    const oldName = decodeURIComponent(params.category);
    const { name } = await request.json();
    const db = await connectToDatabase();
    
    // Check if new category name already exists
    const existingCategory = await db.collection('categories').findOne({ name });
    if (existingCategory && existingCategory.name !== oldName) {
      return json({ error: 'Category already exists' }, { status: 400 });
    }
    
    await db.collection('categories').updateOne(
      { name: oldName },
      { $set: { name } }
    );
    
    // Update category in questions
    await db.collection('questions').updateMany(
      { categories: oldName },
      { $set: { "categories.$[elem]": name } },
      { arrayFilters: [{ "elem": oldName }] }
    );
    
    return json({ success: true });
  } catch (error) {
    console.error('Error updating category:', error);
    return json({ error: 'Failed to update category' }, { status: 500 });
  }
}

// Delete a category
export async function DELETE({ params }) {
  try {
    const categoryName = decodeURIComponent(params.category);
    const db = await connectToDatabase();
    
    await db.collection('categories').deleteOne({ name: categoryName });
    
    // Remove category from questions
    await db.collection('questions').updateMany(
      { categories: categoryName },
      { $pull: { categories: categoryName } }
    );
    
    return json({ success: true });
  } catch (error) {
    console.error('Error deleting category:', error);
    return json({ error: 'Failed to delete category' }, { status: 500 });
  }
}