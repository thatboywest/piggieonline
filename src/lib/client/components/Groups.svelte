<script>
    import { onMount } from 'svelte';
    import { browser } from '$app/environment';
    import { goto } from '$app/navigation';

    // State variables
    let groups = [];
    let loading = false;
    let error = null;
    let summary = {
        totalGroups: 0,
        adminGroups: 0,
        memberGroups: 0,
        totalContributed: 0
    };

    // New group form data
    let newGroup = {
        name: '',
        targetAmount: '',
        goal: 'Custom',
        deadline: '',
        description: ''
    };
    let showCreateForm = false;
    let creating = false;

    // Filter and sort options
    let filters = {
        active: true,
        role: '', // '' for all, 'admin', 'member'
        sort: 'createdAt',
        order: 'desc'
    };

    // Load groups on component mount
    onMount(() => {
        loadGroups();
    });

    // Load groups from API
    async function loadGroups() {
        if (!browser) return;
        
        loading = true;
        error = null;

        try {
            const params = new URLSearchParams();
            if (filters.active !== null) params.append('active', filters.active);
            if (filters.role) params.append('role', filters.role);
            params.append('sort', filters.sort);
            params.append('order', filters.order);

            const response = await fetch(`/api/groups?${params}`, {
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const result = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    goto('/login');
                    return;
                }
                throw new Error(result.message || 'Failed to load groups');
            }

            groups = result.data || [];
            summary = result.summary || summary;
        } catch (err) {
            console.error('Error loading groups:', err);
            error = err.message;
        } finally {
            loading = false;
        }
    }

    // Create new group
    async function createGroup() {
        if (!newGroup.name?.trim() || !newGroup.targetAmount) {
            error = 'Name and target amount are required';
            return;
        }

        if (parseFloat(newGroup.targetAmount) <= 0) {
            error = 'Target amount must be greater than 0';
            return;
        }

        creating = true;
        error = null;

        try {
            const groupData = {
                name: newGroup.name.trim(),
                targetAmount: parseFloat(newGroup.targetAmount),
                goal: newGroup.goal || 'Custom',
                deadline: newGroup.deadline || undefined,
                description: newGroup.description?.trim() || undefined
            };

            const response = await fetch('/api/groups', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(groupData)
            });

            const result = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    goto('/login');
                    return;
                }
                throw new Error(result.message || 'Failed to create group');
            }

            // Reset form and reload groups
            resetForm();
            await loadGroups();
        } catch (err) {
            console.error('Error creating group:', err);
            error = err.message;
        } finally {
            creating = false;
        }
    }

    function resetForm() {
        newGroup = {
            name: '',
            targetAmount: '',
            goal: 'Custom',
            deadline: '',
            description: ''
        };
        showCreateForm = false;
        error = null;
    }

    // Handle filter changes
    function onFilterChange() {
        loadGroups();
    }

    // Get user's role in group
    function getUserRole(group, userId) {
        const member = group.members?.find(m => m.userId._id === userId);
        return member?.role || 'member';
    }

    // Get user's contribution in group
    function getUserContribution(group, userId) {
        const member = group.members?.find(m => m.userId._id === userId);
        return member?.contributedAmount || 0;
    }

    // Calculate progress percentage
    function getProgress(current, target) {
        return Math.min((current / target) * 100, 100);
    }

    // Format currency
    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount || 0);
    }

    // Format date
    function formatDate(dateString) {
        if (!dateString) return 'No deadline';
        return new Date(dateString).toLocaleDateString();
    }
</script>

<div class="max-w-7xl mx-auto p-6">
    <!-- Header with summary stats -->
    <div class="mb-8">
        <div class="flex justify-between items-center mb-4">
            <h2 class="text-3xl font-bold text-gray-800">Piggy Groups</h2>
            <button 
                on:click={() => showCreateForm = !showCreateForm}
                class="bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
                {showCreateForm ? 'Cancel' : 'Create Group'}
            </button>
        </div>

        <!-- Summary Stats -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div class="bg-white p-4 rounded-lg shadow-sm border">
                <h3 class="text-sm font-medium text-gray-600 mb-1">Total Groups</h3>
                <p class="text-2xl font-bold text-gray-800">{summary.totalGroups}</p>
            </div>
            <div class="bg-white p-4 rounded-lg shadow-sm border">
                <h3 class="text-sm font-medium text-gray-600 mb-1">Admin Groups</h3>
                <p class="text-2xl font-bold text-blue-600">{summary.adminGroups}</p>
            </div>
            <div class="bg-white p-4 rounded-lg shadow-sm border">
                <h3 class="text-sm font-medium text-gray-600 mb-1">Member Groups</h3>
                <p class="text-2xl font-bold text-green-600">{summary.memberGroups}</p>
            </div>
            <div class="bg-white p-4 rounded-lg shadow-sm border">
                <h3 class="text-sm font-medium text-gray-600 mb-1">Total Contributed</h3>
                <p class="text-2xl font-bold text-pink-600">{formatCurrency(summary.totalContributed)}</p>
            </div>
        </div>

        <!-- Filters -->
        <div class="flex flex-wrap gap-4 mb-6">
            <select 
                bind:value={filters.role} 
                on:change={onFilterChange}
                class="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500"
            >
                <option value="">All Roles</option>
                <option value="admin">Admin</option>
                <option value="member">Member</option>
            </select>

            <select 
                bind:value={filters.sort} 
                on:change={onFilterChange}
                class="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500"
            >
                <option value="createdAt">Created Date</option>
                <option value="name">Name</option>
                <option value="targetAmount">Target Amount</option>
            </select>

            <select 
                bind:value={filters.order} 
                on:change={onFilterChange}
                class="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500"
            >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
            </select>
        </div>
    </div>

    <!-- Create Group Form -->
    {#if showCreateForm}
        <div class="bg-white p-6 rounded-xl shadow-sm border mb-8">
            <h3 class="text-xl font-semibold mb-4">Create New Group</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Group Name *</label>
                    <input 
                        type="text"
                        bind:value={newGroup.name}
                        placeholder="Enter group name"
                        class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500"
                        required
                    />
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Target Amount *</label>
                    <input 
                        type="number"
                        bind:value={newGroup.targetAmount}
                        placeholder="0.00"
                        min="0.01"
                        step="0.01"
                        class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500"
                        required
                    />
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Goal</label>
                    <select 
                        bind:value={newGroup.goal}
                        class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500"
                    >
                        <option value="Custom">Custom</option>
                        <option value="Vacation">Vacation</option>
                        <option value="Emergency Fund">Emergency Fund</option>
                        <option value="Gift">Gift</option>
                        <option value="Event">Event</option>
                        <option value="Purchase">Purchase</option>
                    </select>
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Deadline (Optional)</label>
                    <input 
                        type="date"
                        bind:value={newGroup.deadline}
                        class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500"
                    />
                </div>

                <div class="md:col-span-2">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label>
                    <textarea 
                        bind:value={newGroup.description}
                        placeholder="Describe the group's purpose..."
                        rows="3"
                        class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500"
                    ></textarea>
                </div>
            </div>

            <div class="flex justify-end gap-3 mt-6">
                <button 
                    type="button"
                    on:click={resetForm}
                    class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    disabled={creating}
                >
                    Cancel
                </button>
                <button 
                    type="button"
                    on:click={createGroup}
                    disabled={creating || !newGroup.name?.trim() || !newGroup.targetAmount}
                    class="px-6 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {creating ? 'Creating...' : 'Create Group'}
                </button>
            </div>
        </div>
    {/if}

    <!-- Error Message -->
    {#if error}
        <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
            <button 
                on:click={() => error = null}
                class="float-right text-red-500 hover:text-red-700"
            >
                ×
            </button>
        </div>
    {/if}

    <!-- Loading State -->
    {#if loading}
        <div class="text-center py-12">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
            <p class="mt-2 text-gray-600">Loading groups...</p>
        </div>
    {:else if groups.length === 0}
        <!-- Empty State -->
        <div class="text-center py-12">
            <div class="text-gray-400 text-6xl mb-4">🏦</div>
            <h3 class="text-xl font-medium text-gray-600 mb-2">No groups found</h3>
            <p class="text-gray-500 mb-4">Create your first group to start saving together!</p>
            <button 
                on:click={() => showCreateForm = true}
                class="bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-lg"
            >
                Create Your First Group
            </button>
        </div>
    {:else}
        <!-- Groups Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each groups as group}
                <div class="bg-white border rounded-xl p-6 hover:shadow-lg transition-shadow">
                    <!-- Group Header -->
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <h3 class="text-xl font-semibold text-gray-800 mb-1">{group.name}</h3>
                            <p class="text-sm text-gray-500">{group.goal}</p>
                        </div>
                        <span class="px-2 py-1 text-xs font-medium rounded-full {getUserRole(group) === 'admin' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}">
                            {getUserRole(group)}
                        </span>
                    </div>

                    <!-- Progress Bar -->
                    <div class="mb-4">
                        <div class="flex justify-between text-sm text-gray-600 mb-1">
                            <span>{formatCurrency(group.currentAmount || 0)}</span>
                            <span>{formatCurrency(group.targetAmount)}</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-2">
                            <div 
                                class="bg-pink-500 h-2 rounded-full transition-all duration-300"
                                style="width: {getProgress(group.currentAmount || 0, group.targetAmount)}%"
                            ></div>
                        </div>
                        <p class="text-xs text-gray-500 mt-1">
                            {Math.round(getProgress(group.currentAmount || 0, group.targetAmount))}% complete
                        </p>
                    </div>

                    <!-- Group Info -->
                    <div class="space-y-2 text-sm text-gray-600 mb-4">
                        <div class="flex justify-between">
                            <span>Members:</span>
                            <span>{group.members?.filter(m => m.isActive).length || 0}</span>
                        </div>
                        <div class="flex justify-between">
                            <span>Your contribution:</span>
                            <span>{formatCurrency(getUserContribution(group))}</span>
                        </div>
                        <div class="flex justify-between">
                            <span>Deadline:</span>
                            <span>{formatDate(group.deadline)}</span>
                        </div>
                    </div>

                    <!-- Description -->
                    {#if group.description}
                        <p class="text-sm text-gray-600 mb-4 line-clamp-2">{group.description}</p>
                    {/if}

                    <!-- Action Buttons -->
                    <div class="space-y-2">
                        <button 
                            on:click={() => goto(`/groups/${group._id}`)}
                            class="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 rounded-lg transition-colors"
                        >
                            View Details
                        </button>
                        <button 
                            on:click={() => goto(`/groups/${group._id}/contribute`)}
                            class="w-full bg-pink-500 hover:bg-pink-600 text-white py-2 rounded-lg transition-colors"
                        >
                            Contribute
                        </button>
                    </div>
                </div>
            {/each}
        </div>
    {/if}
</div>

<style>
    .line-clamp-2 {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
</style>