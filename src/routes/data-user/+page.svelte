<script>
    import DatabaseModal from "$lib/components/DatabaseModal.svelte";
    import { tick } from "svelte";
    import { fade } from "svelte/transition";

    export let data;
    
    let selectedUser = null;
    let showModal = false;
    let isDeleting = false;
    let deleteId = null;
    let searchTerm = "";
    let currentPage = 1;
    let itemsPerPage = 10;

    // Filtered users based on search term
    $: filteredUsers = data.users.filter(user => 
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.mobileNumber?.includes(searchTerm)
    );

    // Paginated users
    $: paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * itemsPerPage, 
        currentPage * itemsPerPage
    );

    // Total pages calculation
    $: totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

    // Page navigation
    function goToPage(page) {
        if (page >= 1 && page <= totalPages) {
            currentPage = page;
        }
    }

    async function openModal(user) {
        selectedUser = null; // Reset first
        showModal = false;

        await tick(); // Wait for reactivity update

        selectedUser = user;
        showModal = true;
    }

    async function deleteUser(id) {
        if (confirm("Are you sure you want to delete this user?")) {
            deleteId = id;
            isDeleting = true;
            
            try {
                const response = await fetch(`/api/users/${id}`, {
                    method: 'DELETE',
                });
                
                if (response.ok) {
                    // Remove user from the list
                    data.users = data.users.filter(user => user._id !== id);
                } else {
                    alert("Failed to delete user. Please try again.");
                }
            } catch (error) {
                console.error("Error deleting user:", error);
                alert("An error occurred while deleting the user.");
            } finally {
                isDeleting = false;
                deleteId = null;
            }
        }
    }
</script>

<div class="container mx-auto px-4 py-6">
    <h1 class="text-2xl font-bold mb-6">User Management</h1>
    
    <!-- Search and filters -->
    <div class="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div class="w-full sm:w-64">
            <input 
                type="text" 
                bind:value={searchTerm} 
                placeholder="Search users..." 
                class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
        </div>
        
        <div class="flex items-center gap-2">
            <label for="itemsPerPage" class="text-sm">Items per page:</label>
            <select 
                id="itemsPerPage"
                bind:value={itemsPerPage} 
                class="px-2 py-1 border rounded-lg"
                on:change={() => currentPage = 1}
            >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
            </select>
        </div>
    </div>
    
    <!-- User count info -->
    <div class="mb-4 text-sm text-gray-600">
        Showing {Math.min(filteredUsers.length, (currentPage - 1) * itemsPerPage + 1)} - 
        {Math.min(filteredUsers.length, currentPage * itemsPerPage)} of {filteredUsers.length} users
    </div>

    <!-- Table -->
    <div class="overflow-x-auto bg-white rounded-lg shadow">
        {#if data.users.length === 0}
            <div class="p-8 text-center text-gray-500">
                <p>No users found.</p>
            </div>
        {:else if filteredUsers.length === 0}
            <div class="p-8 text-center text-gray-500">
                <p>No users match your search criteria.</p>
            </div>
        {:else}
            <table class="w-full border-collapse">
                <thead class="bg-gray-100">
                    <tr>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">S.no</th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mobile</th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applications</th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-200">
                    {#each paginatedUsers as item, i}
                        <tr class="hover:bg-gray-50 transition-colors" transition:fade={{ duration: 150 }}>
                            <td class="px-4 py-3 whitespace-nowrap">{(currentPage - 1) * itemsPerPage + i + 1}</td>
                            <td class="px-4 py-3 whitespace-nowrap font-medium">{item.name || 'N/A'}</td>
                            <td class="px-4 py-3 whitespace-nowrap truncate max-w-[200px]">{item.email || 'N/A'}</td>
                            <td class="px-4 py-3 whitespace-nowrap">{item.mobileNumber || 'N/A'}</td>
                            <td class="px-4 py-3 whitespace-nowrap">
                                <span class="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                                    {item.Applications ? item.Applications.length : 0}
                                </span>
                            </td>
                            <td class="px-4 py-3 whitespace-nowrap">
                                <div class="flex space-x-2">
                                    <button 
                                        class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm transition-colors disabled:opacity-50"
                                        on:click={() => deleteUser(item._id)}
                                        disabled={isDeleting && deleteId === item._id}
                                    >
                                        {#if isDeleting && deleteId === item._id}
                                            <span class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1"></span>
                                        {/if}
                                        Delete
                                    </button>
                                    
                                    {#if item.hasOwnProperty("Applications") && item.Applications.length > 0}
                                        <button
                                            class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm transition-colors"
                                            on:click={() => openModal(item.Applications)}
                                        >
                                            View
                                        </button>
                                    {:else}
                                        <span class="px-3 py-1 text-sm text-gray-400 bg-gray-100 rounded">No Applications</span>
                                    {/if}
                                </div>
                            </td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        {/if}
    </div>
    
    <!-- Pagination -->
    {#if totalPages > 1}
        <div class="mt-6 flex justify-center">
            <nav class="flex items-center space-x-1">
                <button 
                    class="px-3 py-1 rounded border {currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'}"
                    on:click={() => goToPage(1)}
                    disabled={currentPage === 1}
                >
                    First
                </button>
                
                <button 
                    class="px-3 py-1 rounded border {currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'}"
                    on:click={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                >
                    &laquo;
                </button>
                
                {#each Array(Math.min(5, totalPages)) as _, i}
                    {#if totalPages <= 5 || (currentPage <= 3 && i < 5) || (currentPage > totalPages - 3 && i >= totalPages - 5) || (i >= currentPage - 3 && i <= currentPage + 1)}
                        {@const pageNum = totalPages <= 5 ? i + 1 : 
                                        currentPage <= 3 ? i + 1 : 
                                        currentPage > totalPages - 3 ? totalPages - 4 + i : 
                                        currentPage - 2 + i}
                        <button 
                            class="px-3 py-1 rounded border {currentPage === pageNum ? 'bg-blue-500 text-white' : 'hover:bg-gray-100'}"
                            on:click={() => goToPage(pageNum)}
                        >
                            {pageNum}
                        </button>
                    {/if}
                {/each}
                
                <button 
                    class="px-3 py-1 rounded border {currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'}"
                    on:click={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                >
                    &raquo;
                </button>
                
                <button 
                    class="px-3 py-1 rounded border {currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'}"
                    on:click={() => goToPage(totalPages)}
                    disabled={currentPage === totalPages}
                >
                    Last
                </button>
            </nav>
        </div>
    {/if}
</div>

<!-- Modal -->
{#if showModal}
    <div transition:fade={{ duration: 200 }}>
        <DatabaseModal {showModal} user={selectedUser} on:close={() => showModal = false} />
    </div>
{/if}
