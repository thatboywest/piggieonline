<script>
	import { goto } from '$app/navigation';
	
	// Accept user as a prop
	export let user = null;
	
	async function handleLogout() {
		try {
			await fetch('/api/auth/logout', {
				method: 'POST',
				credentials: 'include'
			});
		} catch (err) {
			console.error('Logout error:', err);
		} finally {
			goto('/');
		}
	}
	
	function getHashedEmail(email) {
		if (!email) return '';
		const [username, domain] = email.split('@');
		if (username.length <= 2) return email;
		const visiblePart = username.substring(0, 2);
		const hiddenPart = '*'.repeat(Math.min(username.length - 2, 4));
		return `${visiblePart}${hiddenPart}@${domain}`;
	}
</script>

<!-- Modern Navigation Bar -->
<nav class="bg-pink-50 shadow-lg border-b border-pink-200">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="flex justify-between items-center h-16">
			<!-- Logo/Brand Section -->
			<div class="flex items-center space-x-4">
				<div class="text-3xl animate-bounce">🐷</div>
				<div>
					<h1 class="text-2xl font-bold text-pink-600">
						<a href="/" class="hover:text-pink-700 transition-colors duration-200">
							Piggy Online
						</a>
					</h1>
					<p class="text-xs text-gray-500 -mt-1">Your digital savings companion</p>
				</div>
			</div>

			<!-- User Authentication Section -->
			<div class="flex items-center space-x-4">
				{#if user}
					<!-- Authenticated User Display -->
					<div class="flex items-center space-x-4 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-md border border-pink-100">
						<!-- User Avatar/Icon -->
						<div class="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center">
							<span class="text-white text-sm font-semibold">
								{user.email ? user.email.charAt(0).toUpperCase() : '👤'}
							</span>
						</div>
						
						<!-- User Info -->
						<div class="hidden sm:block">
							<p class="text-sm font-medium text-gray-800">
								{user.name || 'User'}
							</p>
							<p class="text-xs text-gray-500">
								{getHashedEmail(user.email)}
							</p>
						</div>
						
						<!-- Logout Button -->
						<button
							on:click={handleLogout}
							class="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-full text-sm font-medium shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200"
						>
							Logout
						</button>
					</div>
				{:else}
					<!-- Non-authenticated State -->
					<div class="flex items-center space-x-3">
						<button
							on:click={() => goto('/auth/login')}
							class="text-gray-700 hover:text-pink-600 px-4 py-2 rounded-full font-medium transition-all duration-200 hover:bg-pink-100/50"
						>
							Login
						</button>
						<button
							on:click={() => goto('/auth/register')}
							class="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-full font-medium shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200"
						>
							Sign Up
						</button>
					</div>
				{/if}
			</div>
		</div>
	</div>
</nav>

<style>
	/* Custom animations for smooth interactions */
	@keyframes fadeIn {
		from { opacity: 0; transform: translateY(-10px); }
		to { opacity: 1; transform: translateY(0); }
	}
	
	nav {
		animation: fadeIn 0.3s ease-out;
	}
</style>