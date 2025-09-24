<script>
  import { onMount } from 'svelte';

  // Form states
  let piggyName = '';
  let targetAmount = '';
  let savingGoal = 'Vacation';
  let deadline = '';
  let description = '';
  let isLoading = false;
  let showModal = false;
  let createdPiggy = null;
  
  // Deposit modal states
  let depositAmount = '';
  let depositDescription = '';
  let isDepositing = false;
  let depositSuccess = false;

  // Icons as SVG components
  const PiggyBankIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 0-12 0c0 1 0 3 0 5a6 6 0 0 0 9.3 4.9c.4-.3.7-.7.7-1.1v-1.8Z"/><path d="M20 8c0-2.2-1.8-4-4-4-1.7 0-3.1 1.1-3.7 2.6"/><path d="m22 4-2 2"/><path d="M16.8 3.9c.3-.3.6-.5 1-.7 1.5-.6 3.3.1 3.9 1.6.6 1.5-.1 3.3-1.6 3.9l1.6 2.8c.2.3.2.7.2 1-.2.8-.9 1.2-1.7 1.1 0 0-1.6-.3-2.7-.8H16.8c-1.1 0-2.1-.4-2.8-1.1"/><circle cx="11.5" cy="12.5" r=".5"/></svg>`;
  const TargetIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`;
  const CalendarIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>`;
  const DollarSignIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`;
  const PlusIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`;
  const XIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="M6 6l12 12"/></svg>`;

  async function createNewPiggy() {
    if (!piggyName.trim() || !targetAmount || parseFloat(targetAmount) <= 0) {
      alert('Please enter a valid piggy name and target amount');
      return;
    }

    isLoading = true;
    
    try {
      const response = await fetch('/api/piggybank', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: piggyName,
          targetAmount: parseFloat(targetAmount),
          goal: savingGoal,
          deadline: deadline || null,
          description: description
        })
      });

      const result = await response.json();

      if (result.success) {
        createdPiggy = result.data;
        showModal = true;
        // Reset form
        piggyName = '';
        targetAmount = '';
        savingGoal = 'Vacation';
        deadline = '';
        description = '';
      } else {
        alert(result.message || 'Failed to create piggy bank');
      }
    } catch (error) {
      console.error('Error creating piggy bank:', error);
      alert('Failed to create piggy bank. Please try again.');
    } finally {
      isLoading = false;
    }
  }

  async function handleDeposit() {
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      alert('Please enter a valid deposit amount');
      return;
    }

    const token = getAuthToken();
    if (!token) {
      alert('You must be logged in to make a deposit');
      return;
    }

    isDepositing = true;

    try {
      const response = await fetch(`/api/piggybank/${createdPiggy._id}/deposit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        credentials: 'include',
        body: JSON.stringify({
          amount: parseFloat(depositAmount),
          description: depositDescription || 'Initial deposit'
        })
      });

      const result = await response.json();

      if (result.success) {
        depositSuccess = true;
        alert(`Payment initiated successfully! Check your phone for M-Pesa prompt.\nCheckout ID: ${result.checkoutId}`);
      } else {
        alert(result.message || 'Failed to initiate deposit');
      }
    } catch (error) {
      console.error('Error initiating deposit:', error);
      alert('Failed to initiate deposit. Please try again.');
    } finally {
      isDepositing = false;
    }
  }

  function closeModal() {
    showModal = false;
    createdPiggy = null;
    depositAmount = '';
    depositDescription = '';
    depositSuccess = false;
  }

  $: progressPercentage = createdPiggy 
    ? Math.min((createdPiggy.currentAmount / createdPiggy.targetAmount) * 100, 100)
    : 0;

  $: isFormValid = piggyName.trim() && targetAmount && parseFloat(targetAmount) > 0;
  $: isDepositValid = depositAmount && parseFloat(depositAmount) > 0;
</script>

<div class="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4">
  <div class="max-w-md mx-auto">
    <div class="bg-white rounded-2xl shadow-xl p-6">
      <div class="text-center mb-6">
        <div class="mx-auto w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mb-4">
          <div class="w-8 h-8 text-pink-600">
            {@html PiggyBankIcon}
          </div>
        </div>
        <h2 class="text-2xl font-bold text-gray-800">Create New Piggy Bank</h2>
        <p class="text-gray-600 mt-2">Start saving for your dreams today!</p>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-gray-700 font-medium mb-2">
            <div class="inline w-4 h-4 mr-1">
              {@html PiggyBankIcon}
            </div>
            Piggy Name
          </label>
          <input
            type="text"
            bind:value={piggyName}
            class="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
            placeholder="Vacation Fund"
            disabled={isLoading}
          />
        </div>

        <div>
          <label class="block text-gray-700 font-medium mb-2">
            <div class="inline w-4 h-4 mr-1">
              {@html TargetIcon}
            </div>
            Target Amount (KES)
          </label>
          <input
            type="number"
            bind:value={targetAmount}
            class="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
            placeholder="10000"
            min="1"
            disabled={isLoading}
          />
        </div>

        <div>
          <label class="block text-gray-700 font-medium mb-2">Saving Goal</label>
          <select
            bind:value={savingGoal}
            class="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
            disabled={isLoading}
          >
            <option value="Vacation">Vacation</option>
            <option value="Emergency Fund">Emergency Fund</option>
            <option value="New Gadget">New Gadget</option>
            <option value="Education">Education</option>
            <option value="Custom">Custom</option>
          </select>
        </div>

        <div>
          <label class="block text-gray-700 font-medium mb-2">
            <div class="inline w-4 h-4 mr-1">
              {@html CalendarIcon}
            </div>
            Deadline (Optional)
          </label>
          <input
            type="date"
            bind:value={deadline}
            class="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
            disabled={isLoading}
          />
        </div>

        <div>
          <label class="block text-gray-700 font-medium mb-2">Description (Optional)</label>
          <textarea
            bind:value={description}
            class="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all resize-none"
            placeholder="Tell us about your savings goal..."
            rows="3"
            disabled={isLoading}
          ></textarea>
        </div>

        <button
          on:click={createNewPiggy}
          disabled={isLoading || !isFormValid}
          class="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          {#if isLoading}
            <span class="flex items-center justify-center">
              <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Creating...
            </span>
          {:else}
            <span class="flex items-center justify-center">
              <div class="w-5 h-5 mr-2">
                {@html PlusIcon}
              </div>
              Create Piggy Bank
            </span>
          {/if}
        </button>
      </div>
    </div>
  </div>

  <!-- Success Modal -->
  {#if showModal && createdPiggy}
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div class="p-6">
          <!-- Header -->
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-xl font-bold text-gray-800">Piggy Bank Created!</h3>
            <button
              on:click={closeModal}
              class="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <div class="w-6 h-6">
                {@html XIcon}
              </div>
            </button>
          </div>

          <!-- Piggy Bank Details -->
          <div class="bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl p-4 mb-6">
            <div class="text-center mb-4">
              <div class="mx-auto w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center mb-2">
                <div class="w-6 h-6 text-pink-600">
                  {@html PiggyBankIcon}
                </div>
              </div>
              <h4 class="text-lg font-semibold text-gray-800">{createdPiggy.name}</h4>
              <p class="text-sm text-gray-600">{createdPiggy.goal}</p>
            </div>

            <!-- Progress Bar -->
            <div class="mb-4">
              <div class="flex justify-between text-sm text-gray-600 mb-2">
                <span>KES {createdPiggy.currentAmount.toLocaleString()}</span>
                <span>KES {createdPiggy.targetAmount.toLocaleString()}</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3">
                <div
                  class="bg-gradient-to-r from-pink-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                  style="width: {progressPercentage}%"
                ></div>
              </div>
              <p class="text-center text-sm text-gray-600 mt-2">
                {progressPercentage.toFixed(1)}% Complete
              </p>
            </div>

            {#if createdPiggy.deadline}
              <div class="text-center text-sm text-gray-600">
                <div class="inline w-4 h-4 mr-1">
                  {@html CalendarIcon}
                </div>
                Deadline: {new Date(createdPiggy.deadline).toLocaleDateString()}
              </div>
            {/if}
          </div>

          <!-- Deposit Section -->
          {#if !depositSuccess}
            <div class="space-y-4">
              <h4 class="text-lg font-semibold text-gray-800">Make Your First Deposit</h4>
              
              <div>
                <label class="block text-gray-700 font-medium mb-2">
                  <div class="inline w-4 h-4 mr-1">
                    {@html DollarSignIcon}
                  </div>
                  Amount (KES)
                </label>
                <input
                  type="number"
                  bind:value={depositAmount}
                  class="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                  placeholder="1000"
                  min="1"
                  disabled={isDepositing}
                />
              </div>

              <div>
                <label class="block text-gray-700 font-medium mb-2">Note (Optional)</label>
                <input
                  type="text"
                  bind:value={depositDescription}
                  class="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                  placeholder="Initial deposit"
                  disabled={isDepositing}
                />
              </div>

              <div class="flex gap-3">
                <button
                  on:click={closeModal}
                  class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-4 rounded-lg transition-colors"
                  disabled={isDepositing}
                >
                  Skip for Now
                </button>
                
                <button
                  on:click={handleDeposit}
                  disabled={isDepositing || !isDepositValid}
                  class="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {#if isDepositing}
                    <span class="flex items-center justify-center">
                      <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Processing...
                    </span>
                  {:else}
                    Deposit Now
                  {/if}
                </button>
              </div>

              <div class="text-xs text-gray-500 text-center">
                You'll receive an M-Pesa prompt on your registered phone number
              </div>
            </div>
          {:else}
            <div class="text-center space-y-4">
              <div class="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <h4 class="text-lg font-semibold text-gray-800">Payment Initiated!</h4>
              <p class="text-sm text-gray-600">
                Check your phone for the M-Pesa prompt to complete your deposit.
              </p>
              <button
                on:click={closeModal}
                class="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold py-3 px-4 rounded-lg transition-all"
              >
                Done
              </button>
            </div>
          {/if}
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  /* Custom animations for better performance in Svelte */
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  
  .animate-spin {
    animation: spin 1s linear infinite;
  }

  /* Focus styles for accessibility */
  input:focus,
  select:focus,
  textarea:focus,
  button:focus {
    outline: 2px solid transparent;
    outline-offset: 2px;
  }

  /* Smooth transitions */
  * {
    transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    transition-duration: 150ms;
  }
</style>