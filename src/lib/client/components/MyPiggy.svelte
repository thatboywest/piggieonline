<script>
    import { onMount } from 'svelte';
    
    let piggies = [];
    let loading = true;
    let error = null;
    let selectedPiggy = null;
    let showModal = false;
    let showDepositForm = false;
    let depositData = {
        phoneNumber: '',
        amount: '',
        description: ''
    };
    let depositLoading = false;
    let depositError = null;
    let depositSuccess = null;

    // Fetch piggy banks from API
    async function fetchPiggyBanks() {
        try {
            loading = true;
            const response = await fetch('/api/piggybank', {
                credentials: 'include'
            });
            
            const result = await response.json();
            
            if (result.success) {
                piggies = result.data || [];
            } else {
                error = result.message || 'Failed to load piggy banks';
            }
        } catch (err) {
            console.error('Error fetching piggy banks:', err);
            error = 'Failed to load piggy banks';
        } finally {
            loading = false;
        }
    }

    // Open modal with piggy bank details
    function openModal(piggy, showDeposit = false) {
        selectedPiggy = piggy;
        showModal = true;
        showDepositForm = showDeposit;
        if (showDeposit) {
            depositError = null;
            depositSuccess = null;
            depositData = {
                phoneNumber: '',
                amount: '',
                description: `Deposit to ${piggy.name}`
            };
        }
    }

    // Close modal
    function closeModal() {
        showModal = false;
        selectedPiggy = null;
        showDepositForm = false;
        depositData = {
            phoneNumber: '',
            amount: '',
            description: ''
        };
        depositError = null;
        depositSuccess = null;
    }

    // Show deposit form
    function showDeposit() {
        showDepositForm = true;
        depositError = null;
        depositSuccess = null;
        depositData = {
            phoneNumber: '',
            amount: '',
            description: `Deposit to ${selectedPiggy.name}`
        };
    }

    // Hide deposit form
    function hideDepositForm() {
        showDepositForm = false;
        depositData = {
            phoneNumber: '',
            amount: '',
            description: ''
        };
        depositError = null;
        depositSuccess = null;
    }

    // Handle deposit submission
    async function handleDepositSubmit() {
        if (!selectedPiggy) return;
        
        // Validate form
        if (!depositData.phoneNumber.trim()) {
            depositError = 'Phone number is required';
            return;
        }
        
        if (!depositData.amount || parseFloat(depositData.amount) <= 0) {
            depositError = 'Please enter a valid amount';
            return;
        }

        try {
            depositLoading = true;
            depositError = null;
            
            const response = await fetch(`/api/piggybank/${selectedPiggy._id}/deposit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    amount: parseFloat(depositData.amount),
                    description: depositData.description || 'PiggyBank deposit'
                })
            });

            const result = await response.json();

            if (result.success) {
                depositSuccess = `Payment initiated successfully! Check your phone for the M-Pesa prompt.`;
                await fetchPiggyBanks();
                setTimeout(() => {
                    closeModal();
                }, 3000);
            } else {
                depositError = result.message || 'Failed to initiate payment';
            }
        } catch (err) {
            console.error('Deposit error:', err);
            depositError = 'Failed to process deposit. Please try again.';
        } finally {
            depositLoading = false;
        }
    }

    // Format phone number as user types
    function formatPhoneNumber(e) {
        let value = e.target.value.replace(/\D/g, '');
        
        if (value.startsWith('254')) {
            depositData.phoneNumber = value;
        } else if (value.startsWith('0')) {
            depositData.phoneNumber = value;
        } else {
            depositData.phoneNumber = value;
        }
    }

    // Get color based on progress
    function getProgressColor(percentage) {
        if (percentage >= 100) return 'bg-green-500';
        if (percentage >= 75) return 'bg-blue-500';
        if (percentage >= 50) return 'bg-yellow-500';
        if (percentage >= 25) return 'bg-orange-500';
        return 'bg-red-500';
    }

    // Format currency
    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'KSH'
        }).format(amount);
    }

    // Format date
    function formatDate(dateString) {
        if (!dateString) return 'No deadline';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    // Handle deposit (updated to open modal with deposit form)
    function handleDeposit(piggy) {
        openModal(piggy, true);
    }

    onMount(() => {
        fetchPiggyBanks();
    });
</script>

<div class="max-w-7xl mx-auto p-6">
    <div class="flex justify-between items-center mb-8">
        <h2 class="text-3xl font-bold text-gray-800">My Piggy Banks</h2>
        <button 
            on:click={fetchPiggyBanks}
            class="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg transition-colors"
        >
            Refresh
        </button>
    </div>

    {#if loading}
        <div class="flex justify-center items-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
        </div>
    {:else if error}
        <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <p class="font-semibold">Error</p>
            <p>{error}</p>
        </div>
    {:else if piggies.length === 0}
        <div class="text-center py-12">
            <div class="text-6xl mb-4">🐷</div>
            <h3 class="text-xl font-semibold text-gray-700 mb-2">No piggy banks yet!</h3>
            <p class="text-gray-500 mb-6">Create your first piggy bank to start saving.</p>
            <button class="bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-lg font-medium">
                Create Piggy Bank
            </button>
        </div>
    {:else}
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each piggies as piggy, index}
                <div 
                    class="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-200 cursor-pointer transform hover:-translate-y-1"
                    on:click={() => openModal(piggy)}
                >
                    <!-- Header -->
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <h3 class="text-xl font-semibold text-gray-800 mb-1">{piggy.name || 'Untitled'}</h3>
                            <span class="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                                {piggy.goal || 'No goal'}
                            </span>
                        </div>
                        <div class="text-right">
                            <div class="text-2xl font-bold text-pink-600">
                                {piggy.targetAmount > 0 ? Math.round(((piggy.currentAmount || 0) / piggy.targetAmount) * 100) : 0}%
                            </div>
                            {#if piggy.isGoalAchieved}
                                <div class="text-xs text-green-600 font-semibold">✅ Achieved!</div>
                            {/if}
                        </div>
                    </div>

                    <!-- Progress Bar -->
                    <div class="mb-4">
                        <div class="h-4 bg-gray-200 rounded-full overflow-hidden">
                            <div
                                class="h-full rounded-full {getProgressColor(piggy.targetAmount > 0 ? Math.round(((piggy.currentAmount || 0) / piggy.targetAmount) * 100) : 0)} transition-all duration-300"
                                style="width: {piggy.targetAmount > 0 ? Math.min(100, ((piggy.currentAmount || 0) / piggy.targetAmount) * 100) : 0}%"
                            ></div>
                        </div>
                    </div>

                    <!-- Amount Info -->
                    <div class="flex justify-between items-center mb-4">
                        <div class="text-left">
                            <div class="text-sm text-gray-500">Current</div>
                            <div class="text-lg font-semibold text-gray-800">
                                {formatCurrency(piggy.currentAmount || 0)}
                            </div>
                        </div>
                        <div class="text-right">
                            <div class="text-sm text-gray-500">Target</div>
                            <div class="text-lg font-semibold text-gray-800">
                                {formatCurrency(piggy.targetAmount || 0)}
                            </div>
                        </div>
                    </div>

                    <!-- Deadline -->
                    {#if piggy.deadline}
                        <div class="text-center text-sm text-gray-500 mb-4">
                            📅 {formatDate(piggy.deadline)}
                        </div>
                    {/if}

                    <!-- Quick Actions -->
                    <div class="flex space-x-2">
                        <button 
                            class="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors"
                            on:click|stopPropagation={() => handleDeposit(piggy)}
                        >
                            📱 M-Pesa
                        </button>
                        <button 
                            class="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-3 rounded-lg text-sm font-medium transition-colors"
                            on:click|stopPropagation={() => openModal(piggy)}
                        >
                            👁️ View
                        </button>
                    </div>
                </div>
            {/each}
        </div>
    {/if}
</div>

<!-- Combined Modal with Glass Effect -->
{#if showModal && selectedPiggy}
    <div class="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div class="bg-white/95 backdrop-blur-lg border border-white/20 shadow-2xl rounded-2xl max-w-md w-full overflow-hidden">
            <!-- Modal Header -->
            <div class="bg-gradient-to-r from-pink-500 to-pink-600 px-6 py-4">
                <div class="flex justify-between items-center">
                    <div class="flex items-center">
                        <div class="bg-pink-400/50 rounded-full p-2 mr-3">
                            <span class="text-white text-lg">{showDepositForm ? '💰' : '🐷'}</span>
                        </div>
                        <div>
                            <h3 class="text-xl font-bold text-white">{showDepositForm ? 'Make Deposit' : selectedPiggy.name}</h3>
                            <p class="text-pink-100 text-sm">{showDepositForm ? `to ${selectedPiggy.name}` : selectedPiggy.goal}</p>
                        </div>
                    </div>
                    <button 
                        on:click={closeModal}
                        class="text-pink-100 hover:text-white text-2xl w-8 h-8 flex items-center justify-center rounded-full hover:bg-pink-400/50 transition-colors"
                    >
                        ×
                    </button>
                </div>
            </div>

            <!-- Modal Content -->
            <div class="p-6">
                {#if !showDepositForm}
                    <!-- Details View -->
                    <div class="text-center mb-6">
                        <div class="text-4xl font-bold text-pink-600 mb-2">
                            {Math.round((selectedPiggy.currentAmount / selectedPiggy.targetAmount) * 100)}%
                        </div>
                        <div class="text-gray-500">of goal achieved</div>
                    </div>

                    <div class="bg-gray-50/80 backdrop-blur rounded-lg p-4 mb-6">
                        <div class="grid grid-cols-2 gap-4">
                            <div class="text-center">
                                <div class="text-sm text-gray-500 mb-1">Current Amount</div>
                                <div class="text-xl font-bold text-gray-800">
                                    {formatCurrency(selectedPiggy.currentAmount)}
                                </div>
                            </div>
                            <div class="text-center">
                                <div class="text-sm text-gray-500 mb-1">Target Amount</div>
                                <div class="text-xl font-bold text-gray-800">
                                    {formatCurrency(selectedPiggy.targetAmount)}
                                </div>
                            </div>
                        </div>
                        
                        <div class="mt-4 text-center">
                            <div class="text-sm text-gray-500 mb-1">Amount Remaining</div>
                            <div class="text-lg font-semibold text-pink-600">
                                {formatCurrency(Math.max(0, selectedPiggy.targetAmount - selectedPiggy.currentAmount))}
                            </div>
                        </div>
                    </div>

                    {#if selectedPiggy.deadline}
                        <div class="mb-4">
                            <div class="text-sm text-gray-500 mb-1">Deadline</div>
                            <div class="text-gray-800 font-medium">📅 {formatDate(selectedPiggy.deadline)}</div>
                        </div>
                    {/if}

                    <div class="flex space-x-3">
                        <button 
                            on:click={showDeposit}
                            class="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors"
                        >
                            📱 M-Pesa Deposit
                        </button>
                        <button 
                            on:click={closeModal}
                            class="bg-gray-100/80 hover:bg-gray-200/80 backdrop-blur text-gray-700 py-3 px-4 rounded-lg font-medium transition-colors"
                        >
                            Close
                        </button>
                    </div>
                {:else}
                    <!-- Deposit Form -->
                    <div class="bg-gradient-to-br from-pink-50/80 to-purple-50/80 backdrop-blur rounded-xl p-4 mb-6">
                        <div class="flex justify-between items-center mb-2">
                            <span class="text-sm font-medium text-gray-600">Progress</span>
                            <span class="text-lg font-bold text-pink-600">
                                {Math.round((selectedPiggy.currentAmount / selectedPiggy.targetAmount) * 100)}%
                            </span>
                        </div>
                        <div class="w-full bg-gray-200/60 backdrop-blur rounded-full h-2 mb-2">
                            <div 
                                class="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                                style="width: {Math.min(100, (selectedPiggy.currentAmount / selectedPiggy.targetAmount) * 100)}%"
                            ></div>
                        </div>
                        <div class="text-center">
                            <span class="text-sm text-pink-600 font-semibold">
                                {formatCurrency(Math.max(0, selectedPiggy.targetAmount - selectedPiggy.currentAmount))} remaining
                            </span>
                        </div>
                    </div>

                    {#if depositSuccess}
                        <div class="bg-green-50/80 backdrop-blur border-l-4 border-green-400 p-4 mb-4 rounded-r-lg">
                            <p class="text-sm font-medium text-green-800">✅ {depositSuccess}</p>
                        </div>
                    {/if}

                    {#if depositError}
                        <div class="bg-red-50/80 backdrop-blur border-l-4 border-red-400 p-4 mb-4 rounded-r-lg">
                            <p class="text-sm font-medium text-red-800">❌ {depositError}</p>
                        </div>
                    {/if}

                    <form on:submit|preventDefault={handleDepositSubmit} class="space-y-4">
                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-2">M-Pesa Phone Number</label>
                            <input
                                type="tel"
                                bind:value={depositData.phoneNumber}
                                on:input={formatPhoneNumber}
                                placeholder="0712345678"
                                class="w-full px-4 py-3 border border-gray-300/60 backdrop-blur bg-white/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                                required
                                disabled={depositLoading}
                            />
                        </div>

                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-2">Amount (USD)</label>
                            <input
                                type="number"
                                bind:value={depositData.amount}
                                placeholder="0.00"
                                step="0.01"
                                min="0.01"
                                class="w-full px-4 py-3 border border-gray-300/60 backdrop-blur bg-white/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                                required
                                disabled={depositLoading}
                            />
                        </div>

                        <div class="flex space-x-3 pt-2">
                            <button
                                type="submit"
                                disabled={depositLoading}
                                class="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white py-3 px-4 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none flex items-center justify-center"
                            >
                                {#if depositLoading}
                                    <div class="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                                    Processing...
                                {:else}
                                    📱 Send M-Pesa Request
                                {/if}
                            </button>
                            <button
                                type="button"
                                on:click={hideDepositForm}
                                disabled={depositLoading}
                                class="bg-gray-100/80 hover:bg-gray-200/80 backdrop-blur disabled:bg-gray-50/80 text-gray-600 py-3 px-4 rounded-xl font-medium transition-colors"
                            >
                                Back
                            </button>
                        </div>
                    </form>
                {/if}
            </div>
        </div>
    </div>
{/if}