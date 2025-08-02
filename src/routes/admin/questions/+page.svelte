<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import type { Question } from "$lib/models/question";
  import { fade, slide } from "svelte/transition";
  import { Editor } from '@tiptap/core';
  import StarterKit from '@tiptap/starter-kit';
  import Link from '@tiptap/extension-link';
  import TextStyle from '@tiptap/extension-text-style';
  import Color from '@tiptap/extension-color';
  import Highlight from '@tiptap/extension-highlight';
  import Underline from '@tiptap/extension-underline';

  // Define the Question interface for type safety
  interface Question {
    _id?: string;
    text: string;
    choices: string[];
    correctAnswer: number;
    explanation: string;
    difficulty: string;
    categories: string[];
    category?: string; // For backward compatibility
  }

  let questions: Question[] = [];
  let newQuestion: Question = {
    text: "",
    choices: ["", "", "", ""],
    correctAnswer: 0,
    explanation: "",
    difficulty: "Beginner",
    categories: [""],
  };
  let isEditing = false;
  let editingId: string | null = null;

  // Category management
  let categories: string[] = [];
  let selectedCategories: string[] = [""];
  let newCategory = "";
  let editingCategory = "";
  let editingCategoryIndex = -1;

  // UI state management
  let loading = false;
  let showSuccessMessage = false;
  let successMessage = "";
  let currentFilter = "all";
  let editor: Editor | null = null;
  let editorElement: HTMLElement | null = null;

  onMount(async () => {
    await Promise.all([loadQuestions(), fetchCategories()]);
    // Initialize the editor after the DOM is ready
    setTimeout(initEditor, 0);
  });

  onDestroy(() => {
    // Clean up the editor when component is destroyed
    if (editor) {
      editor.destroy();
      editor = null;
    }
  });

  function showSuccess(message: string) {
    successMessage = message;
    showSuccessMessage = true;
    setTimeout(() => {
      showSuccessMessage = false;
    }, 3000);
  }

  async function loadQuestions() {
    try {
      loading = true;
      const url =
        currentFilter !== "all"
          ? `/api/questions?category=${encodeURIComponent(currentFilter)}`
          : "/api/questions";

      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch questions");

      const data = await response.json();
      questions = data.map((q: Question) => ({
        ...q,
        categories: q.categories || (q.category ? [q.category] : ["Home Loans"]),
      }));
    } catch (error) {
      console.error("Error loading questions:", error);
      alert("Failed to load questions. Please try again.");
    } finally {
      loading = false;
    }
  }

  async function fetchCategories() {
    try {
      const response = await fetch("/api/categories");
      if (!response.ok) throw new Error("Failed to fetch categories");
      categories = await response.json();
    } catch (error) {
      console.error("Error fetching categories:", error);
      alert("Failed to fetch categories. Please try again.");
    }
  }

  async function saveQuestion() {
    try {
      if (!newQuestion.text.trim() || newQuestion.choices.some(c => !c.trim())) {
        alert("Please fill in all required fields.");
        return;
      }

      loading = true;
      newQuestion.categories = [...selectedCategories];

      if (isEditing && editingId) {
        const { _id, ...questionWithoutId } = newQuestion;
        const response = await fetch(`/api/questions/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(questionWithoutId),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to update question");
        }
      } else {
        const response = await fetch("/api/questions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(newQuestion),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to save question");
        }
      }

      showSuccess(
        isEditing ? "Question updated successfully!" : "Question added successfully!"
      );
      resetForm();
      await loadQuestions();
    } catch (error) {
      console.error("Error saving question:", error);
      alert(error.message || "An unexpected error occurred");
    } finally {
      loading = false;
    }
  }

  async function deleteQuestion(id: string) {
    if (!confirm("Are you sure you want to delete this question?")) return;

    try {
      loading = true;
      const response = await fetch(`/api/questions/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete question");
      }

      showSuccess("Question deleted successfully!");
      await loadQuestions();
    } catch (error) {
      console.error("Error deleting question:", error);
      alert(error.message || "An unexpected error occurred");
    } finally {
      loading = false;
    }
  }

  function editQuestion(question: Question) {
    newQuestion = { ...question };
    selectedCategories =
      question.categories?.length > 0
        ? [...question.categories]
        : question.category
        ? [question.category]
        : ["Home Loans"];
    isEditing = true;
    editingId = question._id || null;

    // Update the editor content
    setTimeout(() => {
      if (editor) {
        editor.commands.setContent(question.explanation || '');
      }
    }, 0);
  }

  function resetForm() {
    newQuestion = {
      text: "",
      choices: ["", "", "", ""],
      correctAnswer: 0,
      explanation: "",
      difficulty: "Beginner",
      categories: ["Home Loans"],
    };
    selectedCategories = ["Home Loans"];
    isEditing = false;
    editingId = null;

    // Reset the editor content
    if (editor) {
      editor.commands.setContent('');
    }
  }

  // Category management functions
  function toggleCategory(category: string) {
    selectedCategories = selectedCategories.includes(category)
      ? selectedCategories.filter(c => c !== category)
      : [...selectedCategories, category];
  }

  async function addCategory() {
    if (!newCategory.trim()) {
      alert("Category name cannot be empty.");
      return;
    }

    if (categories.includes(newCategory)) {
      alert("This category already exists.");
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

      if (!response.ok) throw new Error("Failed to add category");

      categories = [...categories, newCategory];
      newCategory = "";
    } catch (error) {
      console.error("Error adding category:", error);
      alert("Failed to add category. Please try again.");
    }
  }

  function startEditCategory(index: number) {
    editingCategoryIndex = index;
    editingCategory = categories[index];
  }

  async function updateCategory() {
    if (!editingCategory.trim()) {
      alert("Category name cannot be empty.");
      return;
    }

    if (
      categories.some(
        (c, i) => c === editingCategory && i !== editingCategoryIndex
      )
    ) {
      alert("This category already exists.");
      return;
    }

    try {
      const response = await fetch(
        `/api/categories/${encodeURIComponent(categories[editingCategoryIndex])}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name: editingCategory }),
        }
      );

      if (!response.ok) throw new Error("Failed to update category");

      categories = categories.map((c, i) =>
        i === editingCategoryIndex ? editingCategory : c
      );
      cancelEditCategory();
    } catch (error) {
      console.error("Error updating category:", error);
      alert("Failed to update category. Please try again.");
    }
  }

  function cancelEditCategory() {
    editingCategoryIndex = -1;
    editingCategory = "";
  }

  async function deleteCategory(index: number) {
    if (
      !confirm(
        "Are you sure you want to delete this category? This will affect all questions in this category."
      )
    )
      return;

    try {
      const response = await fetch(
        `/api/categories/${encodeURIComponent(categories[index])}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) throw new Error("Failed to delete category");

      categories = categories.filter((_, i) => i !== index);
      selectedCategories = selectedCategories.filter(c => categories.includes(c));
    } catch (error) {
      console.error("Error deleting category:", error);
      alert("Failed to delete category. Please try again.");
    }
  }

  function initEditor() {
    if (editorElement && !editor) {
      editor = new Editor({
        element: editorElement,
        extensions: [
          StarterKit,
          Link.configure({
            openOnClick: false,
          }),
          TextStyle,
          Color,
          Underline,
          Highlight.configure({
            multicolor: true,
          }),
        ],
        content: newQuestion.explanation || '',
        onTransaction: () => {
          editor = editor; // Force re-render for editor.isActive
        },
        onUpdate: ({ editor }) => {
          newQuestion.explanation = editor.getHTML();
        },
      });
    }
  }
</script>

<!-- Success Message Toast -->
{#if showSuccessMessage}
  <div
    transition:fade={{ duration: 300 }}
    class="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center fadeInRight"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      class="h-5 w-5 mr-2"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fill-rule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
        clip-rule="evenodd"
      />
    </svg>
    {successMessage}
  </div>
{/if}

<!-- Loading Overlay -->
{#if loading}
  <div
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40"
    transition:fade={{ duration: 150 }}
  >
    <div class="bg-white p-8 rounded-lg shadow-lg flex flex-col items-center">
      <div
        class="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-indigo-600 mb-4"
      ></div>
      <p class="text-gray-700">Processing your request...</p>
    </div>
  </div>
{/if}

<div class="container mx-auto p-4 max-w-6xl">
  <div class="flex items-center justify-between mb-6">
    <h1 class="text-3xl font-bold text-indigo-700">Question Management</h1>
    <div
      class="text-sm bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg shadow-sm"
    >
      Total Questions: {questions.length} | Categories: {categories.length}
    </div>
  </div>

  <!-- Question Form Section -->
  <div class="bg-white p-6 rounded-lg shadow-md mb-8" transition:slide>
    <h2 class="text-xl font-semibold mb-4 text-indigo-700 flex items-center">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="h-5 w-5 mr-2"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fill-rule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z"
          clip-rule="evenodd"
        />
      </svg>
      {isEditing ? "Edit Question" : "Add New Question"}
    </h2>

    <form on:submit|preventDefault={saveQuestion} class="space-y-4">
      <div>
        <label class="block mb-1 font-medium text-gray-700">Question Text</label>
        <textarea
          bind:value={newQuestion.text}
          class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500 outline-none"
          rows="3"
          placeholder="Enter your question here..."
          required
        ></textarea>
      </div>

      <div>
        <label class="block mb-1 font-medium text-gray-700">Categories</label>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 mt-2">
          {#each categories as category}
            <div
              class={`p-2 border rounded-md cursor-pointer transition-all duration-200 ${
                selectedCategories.includes(category)
                  ? "bg-indigo-100 border-indigo-300 shadow-sm"
                  : "bg-white hover:bg-gray-50"
              }`}
              on:click={() => toggleCategory(category)}
            >
              <div class="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category)}
                  class="mr-2 text-indigo-600 focus:ring-indigo-500"
                  on:change={() => toggleCategory(category)}
                />
                <span>{category}</span>
              </div>
            </div>
          {/each}
        </div>
      </div>

      <div>
        <label class="block mb-1 font-medium text-gray-700">Answer Choices</label>
        {#each newQuestion.choices as choice, i}
          <div class="flex items-center mb-3">
            <input
              type="radio"
              name="correctAnswer"
              value={i}
              bind:group={newQuestion.correctAnswer}
              class="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500"
            />
            <input
              type="text"
              bind:value={newQuestion.choices[i]}
              class="flex-1 p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500 outline-none"
              placeholder={`Choice ${i + 1}`}
              required
            />
          </div>
        {/each}
      </div>

      <div>
        <label class="block mb-1 font-medium text-gray-700">Explanation</label>
        <div class="border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-indigo-300 focus-within:border-indigo-500">
          <!-- Editor Toolbar -->
          <div class="flex flex-wrap items-center gap-1 p-2 border-b border-gray-200 bg-gray-50 rounded-t-lg">
            <!-- Text Formatting -->
            <button
              type="button"
              class="p-1 rounded hover:bg-gray-200"
              class:bg-indigo-100={editor?.isActive('bold')}
              on:click={() => editor?.chain().focus().toggleBold().run()}
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M13.5 10a2.5 2.5 0 01-2.5 2.5H6v-1h5a1.5 1.5 0 001.5-1.5v-1A1.5 1.5 0 0011 7.5H6v-1h5A2.5 2.5 0 0113.5 9v1z" />
                <path d="M10.5 6H6a1 1 0 01-1-1V4a1 1 0 011-1h4.5a2.5 2.5 0 012.5 2.5v1A2.5 2.5 0 0110.5 9H6v1h4.5a3.5 3.5 0 003.5-3.5v-1A3.5 3.5 0 0010.5 2H6a2 2 0 00-2 2v1a2 2 0 002 2h4.5z" />
              </svg>
            </button>

            <button
              type="button"
              class="p-1 rounded hover:bg-gray-200"
              class:bg-indigo-100={editor?.isActive('italic')}
              on:click={() => editor?.chain().focus().toggleItalic().run()}
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M6 5h8v1H6zM6 9h8v1H6zM6 13h8v1H6zM14 5h1v10h-1zM5 5h1v10H5z" />
                <path d="M10 16l-3-3h6l-3 3z" />
              </svg>
            </button>

            <button
              type="button"
              class="p-1 rounded hover:bg-gray-200"
              class:bg-indigo-100={editor?.isActive('underline')}
              on:click={() => editor?.chain().focus().toggleUnderline().run()}
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M7 3C7 2.44772 6.55228 2 6 2C5.44772 2 5 2.44772 5 3V10C5 12.7614 7.23858 15 10 15C12.7614 15 15 12.7614 15 10V3C15 2.44772 14.5523 2 14 2C13.4477 2 13 2.44772 13 3V10C13 11.6569 11.6569 13 10 13C8.34315 13 7 11.6569 7 10V3Z" />
                <path d="M5 17C5 16.4477 5.44772 16 6 16H14C14.5523 16 15 16.4477 15 17C15 17.5523 14.5523 18 14 18H6C5.44772 18 5 17.5523 5 17Z" />
              </svg>
            </button>

            <div class="w-px h-6 bg-gray-300 mx-1"></div>

            <!-- Text Color -->
            <div class="relative group">
              <button
                type="button"
                class="p-1 rounded hover:bg-gray-200 flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M4 2a2 2 0 00-2 2v11a3 3 0 106 0V4a2 2 0 00-2-2H4zm1 14a1 1 0 100-2 1 1 0 000 2zm5-1.757l4.9-4.9a2 2 0 000-2.828L13.485 5.1a2 2 0 00-2.828 0L10 5.757v8.486zM16 18H9.071l6-6H16a2 2 0 012 2v2a2 2 0 01-2 2z" clip-rule="evenodd" />
                </svg>
                <span class="ml-1">Color</span>
              </button>

              <div class="absolute left-0 mt-0 bg-white border border-gray-200 rounded shadow-lg p-2 hidden group-hover:block z-10">
                <div class="grid grid-cols-5 gap-1">
                  {#each ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#008000'] as color}
                    <button
                      type="button"
                      class="w-6 h-6 rounded-full border border-gray-300"
                      style={`background-color: ${color};`}
                      on:click={() => editor?.chain().focus().setColor(color).run()}
                    ></button>
                  {/each}
                </div>
              </div>
            </div>

            <!-- Highlight -->
            <div class="relative group">
              <button
                type="button"
                class="p-1 rounded hover:bg-gray-200 flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M5 2a2 2 0 00-2 2v14l3.5-2 3.5 2 3.5-2 3.5 2V4a2 2 0 00-2-2H5zm4.707 3.707a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L8.414 9H10a3 3 0 013 3v1a1 1 0 102 0v-1a5 5 0 00-5-5H8.414l1.293-1.293z" clip-rule="evenodd" />
                </svg>
                <span class="ml-1">Highlight</span>
              </button>

              <div class="absolute left-0 mt-0 bg-white border border-gray-200 rounded shadow-lg p-2 hidden group-hover:block z-10">
                <div class="grid grid-cols-5 gap-1">
                  {#each ['#FFFF00', '#FFA500', '#FF6347', '#90EE90', '#ADD8E6'] as color}
                    <button
                      type="button"
                      class="w-6 h-6 rounded-full border border-gray-300"
                      style={`background-color: ${color};`}
                      on:click={() => editor?.chain().focus().toggleHighlight({ color }).run()}
                    ></button>
                  {/each}
                </div>
              </div>
            </div>

            <div class="w-px h-6 bg-gray-300 mx-1"></div>

            <!-- Link -->
            <button
              type="button"
              class="p-1 rounded hover:bg-gray-200 flex items-center"
              class:bg-indigo-100={editor?.isActive('link')}
              on:click={() => {
                const url = window.prompt('URL');
                if (url) {
                  editor?.chain().focus().setLink({ href: url }).run();
                }
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clip-rule="evenodd" />
              </svg>
              <span class="ml-1">Link</span>
            </button>

            <button
              type="button"
              class="p-1 rounded hover:bg-gray-200"
              disabled={!editor?.isActive('link')}
              on:click={() => editor?.chain().focus().unsetLink().run()}
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clip-rule="evenodd" />
                <path d="M4 12a1 1 0 011-1h5a1 1 0 110 2H5a1 1 0 01-1-1z" />
              </svg>
            </button>

            <div class="w-px h-6 Austria mx-1"></div>

            <!-- Lists -->
            <button
              type="button"
              class="p-1 rounded hover:bg-gray-200"
              class:bg-indigo-100={editor?.isActive('bulletList')}
              on:click={() => editor?.chain().focus().toggleBulletList().run()}
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M5 4a1 1 0 011-1h10a1 1 0 110 2H6a1 1 0 01-1-1zm0 6a1 1 0 011-1h10a1 1 0 110 2H6a1 1 0 01-1-1zm0 6a1 1 0 011-1h10a1 1 0 110 2H6a1 1 0 01-1-1zm-4-3a1 1 0 011-1h2a1 1 0 110 2H2a1 1 0 01-1-1zm0-6a1 1 0 011-1h2a1 1 0 110 2H2a1 1 0 01-1-1zm0-6a1 1 0 011-1h2a1 1 0 110 2H2a1 1 0 01-1-1z" clip-rule="evenodd" />
              </svg>
            </button>

            <button
              type="button"
              class="p-1 rounded hover:bg-gray-200"
              class:bg-indigo-100={editor?.isActive('orderedList')}
              on:click={() => editor?.chain().focus().toggleOrderedList().run()}
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M5 4a1 1 0 011-1h10a1 1 0 110 2H6a1 1 0 01-1-1zm0 6a1 1 0 011-1h10a1 1 0 110 2H6a1 1 0 01-1-1zm0 6a1 1 0 011-1h10a1 1 0 110 2H6a1 1 0 01-1-1zm-4-10a1 1 0 100-2 1 1 0 000 2zm0 6a1 1 0 100-2 1 1 0 000 2zm0 6a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>

          <!-- Editor Content Area -->
          <div bind:this={editorElement} class="p-3 min-h-[100px]"></div>
        </div>
      </div>

      <div>
        <label class="block mb-1 font-medium text-gray-700">Difficulty</label>
        <select
          bind:value={newQuestion.difficulty}
          class="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500 outline-none"
        >
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      <div class="flex space-x-2 pt-2">
        <button
          type="submit"
          class="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors duration-200 flex items-center"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-5 w-5 mr-1"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fill-rule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clip-rule="evenodd"
            />
          </svg>
          {isEditing ? "Update" : "Add"} Question
        </button>
        {#if isEditing}
          <button
            type="button"
            on:click={resetForm}
            class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors duration-200 flex items-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5 mr-1"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fill-rule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clip-rule="evenodd"
              />
            </svg>
            Cancel
          </button>
        {/if}
      </div>
    </form>
  </div>
</div>

<div class="bg-white rounded-lg shadow-md container mx-auto p-4 max-w-6xl">
  <h2 class="text-xl font-semibold mb-4">Question List</h2>

  <div class="mb-4">
    <label class="block mb-1">Filter by Category</label>
    <select
      bind:value={currentFilter}
      class="w-full p-2 border rounded-md"
      on:change={loadQuestions}
    >
      <option value="all">All Categories</option>
      {#each categories as category}
        <option value={category}>{category}</option>
      {/each}
    </select>
  </div>

  {#if questions.length === 0}
    <p class="text-gray-500">No questions available.</p>
  {:else}
    <div class="space-y-4">
      {#each questions as question}
        <div class="border p-4 rounded">
          <div class="flex justify-between">
            <h3 class="font-medium">{question.text}</h3>
            <span class="px-2 py-1 text-xs rounded bg-gray-200">
              {question.difficulty}
            </span>
          </div>

          <div class="flex flex-wrap gap-1 my-2">
            {#each question.categories || [question.category] as cat}
              {#if cat}
                <span
                  class="inline-block px-2 py-1 text-xs rounded bg-blue-100 text-blue-800"
                >
                  {cat}
                </span>
              {/if}
            {/each}
          </div>

          <div class="mt-2 space-y-1">
            {#each question.choices as choice, i}
              <div
                class={i === question.correctAnswer
                  ? "text-green-600 font-medium"
                  : ""}
              >
                {i + 1}. {choice}
              </div>
            {/each}
          </div>

          <div class="mt-3 text-sm text-gray-600 bg-yellow-50 p-3 rounded-md border-l-4 border-yellow-300">
            <strong>Explanation:</strong>
            <div class="rich-text-content">{@html question.explanation || ''}</div>
          </div>

          <div class="mt-3 flex space-x-2">
            <button
              on:click={() => editQuestion(question)}
              class="px-3 py-1 text-sm bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
            >
              Edit
            </button>
            <button
              on:click={() => deleteQuestion(question._id || '')}
              class="px-3 py-1 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200"
            >
              Delete
            </button>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  :global(.transition-all) {
    transition-property: all;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    transition-duration: 150ms;
  }

  :global(.hover\:shadow-md:hover) {
    --tw-shadow:
      0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    box-shadow: var(--tw-shadow);
  }

  :global(html) {
    scroll-behavior: smooth;
  }

  :global(input:hover),
  :global(textarea:hover),
  :global(select:hover) {
    border-color: #a5b4fc;
  }

  @keyframes fadeInRight {
    from {
      opacity: 0;
      transform: translateX(20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  :global(.fadeInRight) {
    animation: fadeInRight 0.3s ease-out forwards;
  }

  :global(.rich-text-content) {
    line-height: 1.5;
  }

  :global(.rich-text-content a) {
    color: #4f46e5;
    text-decoration: underline;
  }

  :global(.rich-text-content ul) {
    list-style-type: disc;
    padding-left: 1.5rem;
  }

  :global(.rich-text-content ol) {
    list-style-type: decimal;
    padding-left: 1.5rem;
  }

  :global(.rich-text-content p) {
    margin-bottom: 0.5rem;
  }

  :global(.rich-text-content strong) {
    font-weight: 600;
  }

  :global(.ProseMirror) {
    outline: none;
    min-height: 100px;
  }

  :global(.ProseMirror p.is-editor-empty:first-child::before) {
    content: attr(data-placeholder);
    float: left;
    color: #adb5bd;
    pointer-events: none;
    height: 0;
  }

  button.active {
    background: #4f46e5;
    color: white;
  }
</style>