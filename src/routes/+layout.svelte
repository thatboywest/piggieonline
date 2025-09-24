<script lang="ts">
	import { page } from '$app/stores';
	import '../app.css';
	import Navbar from '$lib/client/components/navbar.svelte';

	// Reactive assignment to get user data from server-side load
	$: user = $page.data.user;
</script>

<Navbar {user} />

<main>
	<slot />
</main>

<style>
	:global(body) {
		margin: 0;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
		background-color: #f9fafb;
	}

	main {
		min-height: calc(100vh - 64px); /* Subtract navbar height */
	}
</style>
