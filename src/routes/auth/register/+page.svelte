<script>
	import { goto } from '$app/navigation';
	
	let name = '';
	let email = '';
	let phoneNumber = '';
	let password = '';
	let confirmPassword = '';
	let isLoading = false;
	let error = '';
	let showPassword = false;
	let showConfirmPassword = false;
	
	// Password strength indicators
	$: passwordStrength = getPasswordStrength(password);
	$: passwordsMatch = password && confirmPassword && password === confirmPassword;
	
	function getPasswordStrength(pwd) {
		if (!pwd) return { score: 0, text: '', color: 'gray' };
		
		let score = 0;
		let feedback = [];
		
		if (pwd.length >= 8) score += 1;
		else feedback.push('at least 8 characters');
		
		if (/[a-z]/.test(pwd)) score += 1;
		else feedback.push('lowercase letter');
		
		if (/[A-Z]/.test(pwd)) score += 1;
		else feedback.push('uppercase letter');
		
		if (/\d/.test(pwd)) score += 1;
		else feedback.push('number');
		
		if (/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) score += 1;
		else feedback.push('special character');
		
		const colors = ['red', 'red', 'orange', 'yellow', 'green', 'green'];
		const texts = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'];
		
		return {
			score,
			text: texts[score] || 'Very weak',
			color: colors[score] || 'red',
			feedback
		};
	}
	
	async function handleRegister() {
		// Client-side validation
		if (!name || !email || !password) {
			error = 'Name, email, and password are required';
			return;
		}
		
		if (password !== confirmPassword) {
			error = 'Passwords do not match';
			return;
		}
		
		if (password.length < 8) {
			error = 'Password must be at least 8 characters long';
			return;
		}
		
		// Email format validation
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email)) {
			error = 'Invalid email format';
			return;
		}
		
		// Phone number validation (if provided)
		if (phoneNumber && phoneNumber.trim()) {
			const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
			if (!phoneRegex.test(phoneNumber.replace(/\s+/g, ''))) {
				error = 'Invalid phone number format';
				return;
			}
		}
		
		isLoading = true;
		error = '';
		
		try {
			// Updated URL to match SvelteKit API route structure
			const response = await fetch('/api/auth/register', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					name: name.trim(),
					email: email.toLowerCase().trim(),
					phoneNumber: phoneNumber?.trim() || undefined,
					password
				})
			});
			
			const data = await response.json();
			
			if (response.ok) {
				// Registration successful - redirect to dashboard
				goto('/dashboard');
			} else {
				error = data.error || 'Registration failed';
			}
		} catch (err) {
			error = 'Network error. Please try again.';
		} finally {
			isLoading = false;
		}
	}
	
	function handleLogin() {
		goto('/auth/login');
	}
</script>

<svelte:head>
	<title>Create Account - Piggy Online</title>
</svelte:head>

<!-- Main Content -->
<div class="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
	<div class="max-w-md w-full space-y-8">
		<!-- Header -->
		<div class="text-center">
			<div class="text-6xl mb-4">🐷</div>
			<h2 class="text-3xl font-bold text-gray-900 mb-2">
				Join Piggy Online
			</h2>
			<p class="text-gray-600">
				Create your account to get started
			</p>
		</div>

		<!-- Register Form -->
		<div class="bg-white rounded-2xl shadow-xl p-8">
			<form on:submit|preventDefault={handleRegister} class="space-y-6">
				{#if error}
					<div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
						{error}
					</div>
				{/if}

				<!-- Name Field -->
				<div>
					<label for="name" class="block text-sm font-medium text-gray-700 mb-2">
						Full Name
					</label>
					<input
						id="name"
						type="text"
						bind:value={name}
						required
						class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors duration-200 text-gray-900 placeholder-gray-400"
						placeholder="Enter your full name"
						disabled={isLoading}
					/>
				</div>

				<!-- Email Field -->
				<div>
					<label for="email" class="block text-sm font-medium text-gray-700 mb-2">
						Email address
					</label>
					<div class="relative">
						<input
							id="email"
							type="email"
							bind:value={email}
							required
							class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors duration-200 text-gray-900 placeholder-gray-400"
							placeholder="Enter your email"
							disabled={isLoading}
						/>
						<div class="absolute inset-y-0 right-0 pr-3 flex items-center">
							<svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
							</svg>
						</div>
					</div>
				</div>

				<!-- Phone Number Field (Optional) -->
				<div>
					<label for="phoneNumber" class="block text-sm font-medium text-gray-700 mb-2">
						Phone Number <span class="text-gray-400 text-xs">(Optional)</span>
					</label>
					<div class="relative">
						<input
							id="phoneNumber"
							type="tel"
							bind:value={phoneNumber}
							class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors duration-200 text-gray-900 placeholder-gray-400"
							placeholder="Enter your phone number"
							disabled={isLoading}
						/>
						<div class="absolute inset-y-0 right-0 pr-3 flex items-center">
							<svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
							</svg>
						</div>
					</div>
				</div>

				<!-- Password Field -->
				<div>
					<label for="password" class="block text-sm font-medium text-gray-700 mb-2">
						Password
					</label>
					<div class="relative">
						<input
							id="password"
							type={showPassword ? 'text' : 'password'}
							bind:value={password}
							required
							class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors duration-200 text-gray-900 placeholder-gray-400 pr-12"
							placeholder="Enter your password"
							disabled={isLoading}
						/>
						<button
							type="button"
							class="absolute inset-y-0 right-0 pr-3 flex items-center"
							on:click={() => showPassword = !showPassword}
							disabled={isLoading}
						>
							{#if showPassword}
								<svg class="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
								</svg>
							{:else}
								<svg class="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
								</svg>
							{/if}
						</button>
					</div>
					
					<!-- Password Strength Indicator -->
					{#if password}
						<div class="mt-2">
							<div class="flex items-center space-x-2">
								<div class="flex-1 bg-gray-200 rounded-full h-2">
									<div 
										class="h-2 rounded-full transition-all duration-300"
										class:bg-red-500={passwordStrength.color === 'red'}
										class:bg-orange-500={passwordStrength.color === 'orange'}
										class:bg-yellow-500={passwordStrength.color === 'yellow'}
										class:bg-green-500={passwordStrength.color === 'green'}
										style="width: {(passwordStrength.score / 5) * 100}%"
									></div>
								</div>
								<span class="text-xs font-medium"
									class:text-red-600={passwordStrength.color === 'red'}
									class:text-orange-600={passwordStrength.color === 'orange'}
									class:text-yellow-600={passwordStrength.color === 'yellow'}
									class:text-green-600={passwordStrength.color === 'green'}
								>
									{passwordStrength.text}
								</span>
							</div>
							{#if passwordStrength.feedback.length > 0}
								<p class="text-xs text-gray-500 mt-1">
									Add: {passwordStrength.feedback.join(', ')}
								</p>
							{/if}
						</div>
					{/if}
				</div>

				<!-- Confirm Password Field -->
				<div>
					<label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-2">
						Confirm Password
					</label>
					<div class="relative">
						<input
							id="confirmPassword"
							type={showConfirmPassword ? 'text' : 'password'}
							bind:value={confirmPassword}
							required
							class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors duration-200 text-gray-900 placeholder-gray-400 pr-12"
							placeholder="Confirm your password"
							disabled={isLoading}
						/>
						<button
							type="button"
							class="absolute inset-y-0 right-0 pr-3 flex items-center"
							on:click={() => showConfirmPassword = !showConfirmPassword}
							disabled={isLoading}
						>
							{#if showConfirmPassword}
								<svg class="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
								</svg>
							{:else}
								<svg class="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
								</svg>
							{/if}
						</button>
					</div>
					
					<!-- Password Match Indicator -->
					{#if confirmPassword}
						<div class="mt-1 flex items-center">
							{#if passwordsMatch}
								<svg class="h-4 w-4 text-green-500 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
								</svg>
								<span class="text-xs text-green-600">Passwords match</span>
							{:else}
								<svg class="h-4 w-4 text-red-500 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
								</svg>
								<span class="text-xs text-red-600">Passwords don't match</span>
							{/if}
						</div>
					{/if}
				</div>

				<!-- Terms Agreement -->
				<div class="flex items-start">
					<input
						id="terms"
						type="checkbox"
						required
						class="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded mt-1"
					/>
					<label for="terms" class="ml-2 block text-sm text-gray-700">
						I agree to the <a href="/terms" class="text-pink-600 hover:text-pink-800 font-medium">Terms of Service</a> and <a href="/privacy" class="text-pink-600 hover:text-pink-800 font-medium">Privacy Policy</a>
					</label>
				</div>

				<!-- Submit Button -->
				<button
					type="submit"
					disabled={isLoading || !passwordsMatch || passwordStrength.score < 2}
					class="w-full flex justify-center items-center px-4 py-3 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
				>
					{#if isLoading}
						<svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
							<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
							<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
						</svg>
						Creating account...
					{:else}
						Create Account
					{/if}
				</button>
			</form>

			<!-- Login Link -->
			<div class="mt-6 text-center">
				<p class="text-sm text-gray-600">
					Already have an account?
					<button
						on:click={handleLogin}
						class="font-medium text-pink-600 hover:text-pink-800 transition-colors duration-200"
					>
						Sign in here
					</button>
				</p>
			</div>
		</div>
	</div>
</div>