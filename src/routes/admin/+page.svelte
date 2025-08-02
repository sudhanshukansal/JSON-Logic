<script lang="ts">
    import { onMount } from "svelte";
    import { categories, questions, loadCategories, loadQuestions } from "$lib/stores/quizStore";
    import { fade, slide } from 'svelte/transition';
    import { quintOut } from 'svelte/easing';

    let newQuestion = {
        text: "",
        choices: ["", "", "", ""],
        correctAnswer: 0,
        explanation: "",
        difficulty: "Beginner",
        categories: ["Home Loans"],
    };

    const difficulties = ["Beginner", "Intermediate", "Advanced"];
    
    // For tracking selected categories in the multi-select
    let selectedCategories = ["Home Loans"];

    let newCategory = "";
    let editingCategory = "";
    let editingCategoryIndex = -1;
    let currentFilter = "all";

    onMount(async () => {
        await loadCategories();
        await loadQuestions();
    });

    let showSuccessMessage = false;
    let successMessage = '';

    function showSuccess(message: string) {
        successMessage = message;
        showSuccessMessage = true;
        setTimeout(() => {
            showSuccessMessage = false;
        }, 3000);
    }

    async function addQuestion() {
        if (!validateQuestion()) return;
        
        // Ensure categories is set from selectedCategories
        newQuestion.categories = [...selectedCategories];
        
        const response = await fetch("/api/questions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(newQuestion),
        });

        if (response.ok) {
            // Reset form
            newQuestion = {
                text: "",
                choices: ["", "", "", ""],
                correctAnswer: 0,
                explanation: "",
                difficulty: "Beginner",
                categories: ["Home Loans"],
            };
            selectedCategories = ["Home Loans"];

            // Reload questions to update the UI
            await loadQuestions(currentFilter !== "all" ? currentFilter : null);
        }
    }

    function validateQuestion() {
        if (!newQuestion.text.trim()) {
            alert("Question text is required");
            return false;
        }
        
        if (selectedCategories.length === 0) {
            alert("Please select at least one category");
            return false;
        }
        
        for (const choice of newQuestion.choices) {
            if (!choice.trim()) {
                alert("All choices must be filled out");
                return false;
            }
        }
        
        if (!newQuestion.explanation.trim()) {
            alert("Explanation is required");
            return false;
        }
        
        return true;
    }

    function toggleCategory(category) {
        if (selectedCategories.includes(category)) {
            selectedCategories = selectedCategories.filter(c => c !== category);
        } else {
            selectedCategories = [...selectedCategories, category];
        }
    }

    async function addCategory() {
        if (!newCategory.trim()) {
            alert('Category name cannot be empty');
            return;
        }

        try {
            const response = await fetch("/api/categories", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ name: newCategory }),
            });

            if (response.ok) {
                // Reload categories to update the UI
                await loadCategories();
                newCategory = "";
            }
        } catch (error) {
            console.error("Error adding category:", error);
            alert('Failed to add category. Please try again.');
        }
    }

    function startEditCategory(index) {
        editingCategoryIndex = index;
        editingCategory = $categories[index];
    }

    async function updateCategory() {
        if (!editingCategory.trim() || editingCategoryIndex === -1) return;

        // Check if category already exists
        if (
            $categories.includes(editingCategory) &&
            $categories[editingCategoryIndex] !== editingCategory
        ) {
            alert("This category already exists");
            return;
        }

        try {
            const response = await fetch(
                `/api/categories/${encodeURIComponent($categories[editingCategoryIndex])}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ name: editingCategory }),
                },
            );

            if (response.ok) {
                // Reload categories and questions to update the UI
                await loadCategories();
                await loadQuestions(currentFilter !== "all" ? currentFilter : null);
                cancelEditCategory();
            }
        } catch (error) {
            console.error("Error updating category:", error);
        }
    }

    function cancelEditCategory() {
        editingCategoryIndex = -1;
        editingCategory = "";
    }

    async function deleteCategory(index) {
        if (
            !confirm(
                `Are you sure you want to delete the category "${$categories[index]}"?`,
            )
        )
            return;

        try {
            const response = await fetch(
                `/api/categories/${encodeURIComponent($categories[index])}`,
                {
                    method: "DELETE",
                },
            );

            if (response.ok) {
                // Reload categories and questions to update the UI
                await loadCategories();
                await loadQuestions(currentFilter !== "all" ? currentFilter : null);
            }
        } catch (error) {
            console.error("Error deleting category:", error);
        }
    }

    async function filterQuestions(category) {
        currentFilter = category;
        await loadQuestions(category !== "all" ? category : null);
    }

    async function deleteQuestion(id) {
        if (confirm("Are you sure you want to delete this question?")) {
            const response = await fetch(`/api/questions/${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                // Reload questions to update the UI
                await loadQuestions(currentFilter !== "all" ? currentFilter : null);
            }
        }
    }
</script>

<!-- Success Message Toast -->
{#if showSuccessMessage}
    <div
        transition:fade
        class="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50"
    >
        {successMessage}
    </div>
{/if}

<div class="max-w-4xl mx-auto">
    <div class="flex items-center justify-between mb-8">
        <h1 class="text-3xl font-bold">Quiz Admin</h1>
        <div class="text-sm text-gray-600">
            Total Questions: {$questions.length} | Categories: {$categories.length}
        </div>
    </div>

    <!-- Category Management Section -->
    <div class="bg-white p-6 rounded-xl shadow-lg mb-8" transition:slide={{duration: 300, easing: quintOut}}>
        <div class="flex items-center justify-between mb-4">
            <h2 class="text-xl font-semibold">Category Management</h2>
            <span class="text-sm text-gray-600">{$categories.length} categories</span>
        </div>

        <div class="mb-6">
            <div class="flex mb-4">
                <input
                    type="text"
                    bind:value={newCategory}
                    placeholder="New category name"
                    class="flex-1 p-2 border rounded-md mr-2 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
                />
                <button
                    on:click={addCategory}
                    class="px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-md hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 shadow-md hover:shadow-lg"
                >
                    Add Category
                </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                {#each $categories as category, i}
                    <div 
                        class="flex items-center p-3 border rounded-lg bg-white hover:shadow-md transition-shadow duration-200"
                        transition:slide
                    >
                        {#if editingCategoryIndex === i}
                            <input
                                type="text"
                                bind:value={editingCategory}
                                class="flex-1 p-2 border rounded-md mr-2 focus:ring-2 focus:ring-indigo-200"
                            />
                            <div class="flex space-x-2">
                                <button
                                    on:click={updateCategory}
                                    class="px-3 py-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                                >
                                    Save
                                </button>
                                <button
                                    on:click={cancelEditCategory}
                                    class="px-3 py-1.5 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        {:else}
                            <span class="flex-1 font-medium">{category}</span>
                            <div class="flex space-x-2">
                                <button
                                    on:click={() => startEditCategory(i)}
                                    class="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors"
                                >
                                    Edit
                                </button>
                                <button
                                    on:click={() => deleteCategory(i)}
                                    class="px-3 py-1.5 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors"
                                >
                                    Delete
                                </button>
                            </div>
                        {/if}
                    </div>
                {/each}
            </div>
        </div>
    </div>

    <!-- Add New Question Section -->
    <div class="bg-white p-6 rounded-xl shadow-lg mb-8" transition:slide={{duration: 300, easing: quintOut}}>
        <h2 class="text-xl font-semibold mb-4">Add New Question</h2>

        <div class="space-y-6">
            <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">
                    Question Text
                </label>
                <textarea
                    bind:value={newQuestion.text}
                    class="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
                    rows="3"
                    placeholder="Enter your question here..."
                ></textarea>
            </div>

            <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-1"
                    >Categories (Select Multiple)</label
                >
                <div class="grid grid-cols-2 gap-2 mt-2">
                    {#each $categories as category}
                        <div 
                            class={`p-2 border rounded-md cursor-pointer ${
                                selectedCategories.includes(category) 
                                    ? 'bg-indigo-100 border-indigo-300' 
                                    : 'bg-white hover:bg-gray-50'
                            }`}
                            on:click={() => toggleCategory(category)}
                        >
                            <div class="flex items-center">
                                <input 
                                    type="checkbox" 
                                    checked={selectedCategories.includes(category)} 
                                    class="mr-2"
                                    on:change={() => toggleCategory(category)}
                                />
                                <span>{category}</span>
                            </div>
                        </div>
                    {/each}
                </div>
            </div>

            <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-1"
                    >Difficulty</label
                >
                <select
                    bind:value={newQuestion.difficulty}
                    class="w-full p-2 border rounded-md"
                >
                    {#each difficulties as difficulty}
                        <option value={difficulty}>{difficulty}</option>
                    {/each}
                </select>
            </div>

            <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-1"
                    >Answer Choices</label
                >
                {#each newQuestion.choices as _, i}
                    <div class="flex items-center mb-2">
                        <input
                            type="radio"
                            name="correctAnswer"
                            value={i}
                            bind:group={newQuestion.correctAnswer}
                            class="mr-2"
                        />
                        <input
                            type="text"
                            bind:value={newQuestion.choices[i]}
                            class="flex-1 p-2 border rounded-md"
                            placeholder={`Choice ${i + 1}`}
                        />
                    </div>
                {/each}
            </div>

            <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-1"
                    >Explanation</label
                >
                <textarea
                    bind:value={newQuestion.explanation}
                    class="w-full p-2 border rounded-md"
                    rows="3"
                ></textarea>
            </div>

            <button
                on:click={addQuestion}
                class="w-full px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg font-medium hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 shadow-md hover:shadow-lg"
            >
                Add Question
            </button>
        </div>
    </div>

    <!-- Existing Questions Section -->
    <div class="bg-white p-6 rounded-xl shadow-lg" transition:slide={{duration: 300, easing: quintOut}}>
        <div class="flex items-center justify-between mb-4">
            <h2 class="text-xl font-semibold">Existing Questions</h2>
            <span class="text-sm text-gray-600">{$questions.length} questions</span>
        </div>

        <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-1"
                >Filter by Category</label
            >
            <select
                id="categoryFilter"
                class="w-full p-2 border rounded-md"
                on:change={(e) => filterQuestions(e.target.value)}
            >
                <option value="all">All Categories</option>
                {#each $categories as category}
                    <option value={category}>{category}</option>
                {/each}
            </select>
        </div>

        {#if $questions.length === 0}
            <p class="text-gray-500 text-center py-4">No questions found</p>
        {:else}
            <div class="space-y-4">
                {#each $questions as question, i}
                    <div class="border p-4 rounded-lg">
                        <div class="flex justify-between items-start mb-2">
                            <div>
                                <span
                                    class="inline-block px-2 py-1 text-xs rounded bg-gray-200 mr-2 mb-2"
                                >
                                    {question.difficulty}
                                </span>
                                <div class="flex flex-wrap gap-1 mb-2">
                                    {#each question.categories || [question.category] as cat}
                                        <span
                                            class="inline-block px-2 py-1 text-xs rounded bg-indigo-100 text-indigo-800"
                                        >
                                            {cat}
                                        </span>
                                    {/each}
                                </div>
                                <p class="font-medium">{question.text}</p>
                            </div>
                            <button
                                on:click={() => deleteQuestion(question._id)}
                                class="text-dangerColor hover:text-red-700"
                            >
                                Delete
                            </button>
                        </div>

                        <div class="space-y-1 mb-2">
                            {#each question.choices as choice, j}
                                <div
                                    class={j === question.correctAnswer
                                        ? "text-green-600 font-medium"
                                        : ""}
                                >
                                    {j === question.correctAnswer ? "✓" : "○"}
                                    {choice}
                                </div>
                            {/each}
                        </div>

                        {#if question.explanation}
                            <div class="text-sm text-gray-600 mt-2">
                                <strong>Explanation:</strong>
                                {question.explanation}
                            </div>
                        {/if}
                    </div>
                {/each}
            </div>
        {/if}
    </div>
</div>

<style>
    :global(.transition-all) {
        transition-property: all;
        transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
        transition-duration: 150ms;
    }
    
    :global(.hover\:shadow-md:hover) {
        --tw-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        box-shadow: var(--tw-shadow);
    }
</style>