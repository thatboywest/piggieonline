<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	
	let mounted = false;
	
	onMount(() => {
		mounted = true;
	});
	
	function handleGetStarted() {
		goto('/auth/register');
	}
</script>

<style>
	@keyframes fade-up {
		from {
			opacity: 0;
			transform: translateY(30px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	
	@keyframes float {
		0%, 100% { transform: translateY(0px); }
		50% { transform: translateY(-10px); }
	}
	
	.animate-fade-up {
		animation: fade-up 0.8s ease-out forwards;
	}
	
	.animate-fade-up-delay {
		opacity: 0;
		animation: fade-up 0.8s ease-out 0.3s forwards;
	}
	
	.animate-fade-up-delay-2 {
		opacity: 0;
		animation: fade-up 0.8s ease-out 0.6s forwards;
	}
	
	.float-gentle {
		animation: float 4s ease-in-out infinite;
	}
</style>

<section class="relative min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center">
	<!-- Simple background decoration -->
	<div class="absolute inset-0 overflow-hidden">
		<div class="absolute top-20 right-20 w-64 h-64 bg-pink-100 rounded-full blur-3xl opacity-60"></div>
		<div class="absolute bottom-20 left-20 w-80 h-80 bg-blue-50 rounded-full blur-3xl opacity-40"></div>
	</div>

	<div class="container mx-auto px-6 lg:px-8 relative z-10">
		<div class="max-w-4xl mx-auto text-center">
			<!-- Main headline -->
			<div class="animate-fade-up mb-8">
				<h1 class="text-6xl lg:text-7xl font-bold text-gray-900 leading-tight">
					Save money.
					<span class="text-pink-500 block">Build wealth.</span>
				</h1>
			</div>

			<!-- Subheading -->
			<div class="animate-fade-up-delay mb-12">
				<p class="text-xl text-gray-600 max-w-2xl mx-auto">
					The simplest way to grow your savings automatically. Start with any amount and watch it grow.
				</p>
			</div>

			<!-- CTA Button -->
			<div class="animate-fade-up-delay-2 mb-20">
				<button
					on:click={handleGetStarted}
					class="bg-pink-500 hover:bg-pink-600 text-white text-lg font-semibold px-8 py-4 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
				>
					Start saving today
				</button>
			</div>

			<!-- Simple feature icons -->
			<div class="animate-fade-up-delay-2">
				<div class="flex justify-center items-center space-x-16 opacity-60">
					<div class="flex flex-col items-center space-y-2 float-gentle">
						<svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
						</svg>
						<span class="text-sm text-gray-500 font-medium">Secure</span>
					</div>
					
					<div class="flex flex-col items-center space-y-2 float-gentle" style="animation-delay: 0.5s;">
						<svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
						</svg>
						<span class="text-sm text-gray-500 font-medium">Fast</span>
					</div>
					
					<div class="flex flex-col items-center space-y-2 float-gentle" style="animation-delay: 1s;">
						<svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
						</svg>
						<span class="text-sm text-gray-500 font-medium">Simple</span>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>