<script>
    import { page } from '$app/stores';
    import { goto } from '$app/navigation';
    
    import CreatePiggy from '$lib/client/components/CreatePiggy.svelte';
    import MyPiggy from '$lib/client/components/MyPiggy.svelte';
    import Invite from '$lib/client/components/Invite.svelte';
    import Groups from '$lib/client/components/Groups.svelte';
    
    // Active tab state
    let activeTab = 'myPiggy';
    let sidebarOpen = false;
    
    function navigate(tab) {
        activeTab = tab;
        sidebarOpen = false;
    }
    
    function toggleSidebar() {
        sidebarOpen = !sidebarOpen;
    }
    
    // Navigation items
    const navItems = [
        { 
            id: 'myPiggy', 
            label: 'My Piggy Bank', 
            title: 'My Piggy Bank',
            subtitle: 'Track your savings progress and manage your goals',
            icon: 'M19 7h-3V6a4 4 0 0 0-8 0v1H5a1 1 0 0 0-1 1v11a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V8a1 1 0 0 0-1-1zM10 6a2 2 0 0 1 4 0v1h-4V6zm8 13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V9h2v1a1 1 0 0 0 2 0V9h4v1a1 1 0 0 0 2 0V9h2v10z'
        },
        { 
            id: 'createPiggy', 
            label: 'Create New', 
            title: 'Create New Piggy',
            subtitle: 'Start a new savings goal and begin your journey',
            icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z'
        },
        { 
            id: 'invite', 
            label: 'Invite Friends', 
            title: 'Invite Friends',
            subtitle: 'Share your savings journey with friends and family',
            icon: 'M16 4c0-1.11.89-2 2-2s2 .89 2 2-.89 2-2 2-2-.89-2-2zM4 18v-4h3v4h2v-4h2l-3-3L5 14h2v4H4zM18 8h-3v2h3c.55 0 1 .45 1 1v4h-2v-3h-2v3h-2v-3H9v3H7v-3H5v3H3v-4c0-.55.45-1 1-1h3V8H4c-.55 0-1 .45-1 1v9h16v-9c0-.55-.45-1-1-1z'
        },
        { 
            id: 'groups', 
            label: 'Groups', 
            title: 'Savings Groups',
            subtitle: 'Collaborate with others on shared savings goals',
            icon: 'M16 4c0-1.11.89-2 2-2s2 .89 2 2-.89 2-2 2-2-.89-2-2zM9 13c1.11 0 2-.89 2-2 0-.38-.1-.73-.29-1.03L12.62 8.3c.24-.24.38-.57.38-.92 0-.71-.57-1.28-1.28-1.28S10.44 6.67 10.44 7.38c0 .35.14.68.38.92l1.91 1.67c-.19.3-.29.65-.29 1.03 0 1.11.89 2 2 2z'
        }
    ];
    
    $: currentNav = navItems.find(item => item.id === activeTab);
</script>

<div class="flex h-screen bg-gray-50">
    <!-- Sidebar -->
    <aside class="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 {sidebarOpen ? 'translate-x-0' : '-translate-x-full'}">
        <!-- Logo/Brand -->
        <div class="flex items-center justify-between h-16 px-6 border-b border-gray-200">
            <div class="flex items-center">
                <div class="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center">
                    <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                </div>
                <span class="ml-3 text-xl font-bold text-gray-900">SaveUp</span>
            </div>
            <button class="lg:hidden" on:click={toggleSidebar}>
                <svg class="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </div>
        
        <!-- Navigation -->
        <nav class="mt-6 px-3">
            <div class="space-y-1">
                {#each navItems as item}
                    <button
                        class="w-full flex items-center px-3 py-3 text-left rounded-lg transition-colors duration-200 group
                               {activeTab === item.id 
                                 ? 'bg-pink-50 text-pink-700 border-r-2 border-pink-500' 
                                 : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'}"
                        on:click={() => navigate(item.id)}
                    >
                        <svg class="w-5 h-5 mr-3 {activeTab === item.id ? 'text-pink-500' : 'text-gray-400 group-hover:text-gray-500'}" fill="currentColor" viewBox="0 0 24 24">
                            <path d={item.icon}/>
                        </svg>
                        <span class="font-medium">{item.label}</span>
                        {#if activeTab === item.id}
                            <div class="ml-auto w-2 h-2 bg-pink-500 rounded-full"></div>
                        {/if}
                    </button>
                {/each}
            </div>
        </nav>
        
        <!-- Quick Stats in Sidebar -->
        <div class="px-3 mt-8">
            <div class="bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg p-4 text-white">
                <h3 class="text-sm font-medium opacity-90">Total Saved</h3>
                <p class="text-2xl font-bold">KSH 45,230</p>
                <p class="text-xs opacity-75 mt-1">Across 3 goals</p>
            </div>
        </div>
        
        <!-- User Profile -->
        <div class="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
            <div class="flex items-center">
                <div class="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                    U
                </div>
                <div class="ml-3">
                    <div class="text-sm font-medium text-gray-900">User Name</div>
                    <div class="text-xs text-gray-500">Premium Member</div>
                </div>
            </div>
        </div>
    </aside>
    
    <!-- Mobile sidebar overlay -->
    {#if sidebarOpen}
        <div class="fixed inset-0 bg-gray-600 bg-opacity-75 z-40 lg:hidden" on:click={toggleSidebar}></div>
    {/if}
    
    <!-- Main Content -->
    <div class="flex-1 flex flex-col overflow-hidden">
        <!-- Top Header -->
        <header class="bg-white shadow-sm border-b border-gray-200">
            <div class="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
                <button class="lg:hidden" on:click={toggleSidebar}>
                    <svg class="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                    </svg>
                </button>
                
                <div class="flex-1 min-w-0 ml-4 lg:ml-0">
                    <h1 class="text-2xl font-bold text-gray-900 truncate">
                        {currentNav?.title || 'Dashboard'}
                    </h1>
                </div>
                
                <div class="flex items-center space-x-4">
                    <button class="p-2 text-gray-400 hover:text-gray-500 relative">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-5 5v-5zM4.58 13.674A9.954 9.954 0 0 1 12 11c4.518 0 8.418 3.24 9.42 7.674"/>
                        </svg>
                        <span class="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
                    </button>
                    <button class="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200">
                        New Goal
                    </button>
                </div>
            </div>
        </header>
        
        <!-- Main content area -->
        <main class="flex-1 overflow-y-auto bg-gray-50">
            <div class="py-6">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <!-- Stats Overview -->
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div class="bg-white rounded-lg shadow p-6">
                            <div class="flex items-center">
                                <div class="flex-shrink-0">
                                    <div class="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                                        <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                            <path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z"/>
                                        </svg>
                                    </div>
                                </div>
                                <div class="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt class="text-sm font-medium text-gray-500 truncate">Total Balance</dt>
                                        <dd class="text-lg font-medium text-gray-900">KSH 45,230</dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                        
                        <div class="bg-white rounded-lg shadow p-6">
                            <div class="flex items-center">
                                <div class="flex-shrink-0">
                                    <div class="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                                        <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                        </svg>
                                    </div>
                                </div>
                                <div class="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt class="text-sm font-medium text-gray-500 truncate">Active Goals</dt>
                                        <dd class="text-lg font-medium text-gray-900">3</dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                        
                        <div class="bg-white rounded-lg shadow p-6">
                            <div class="flex items-center">
                                <div class="flex-shrink-0">
                                    <div class="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                                        <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                            <path fill-rule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"/>
                                        </svg>
                                    </div>
                                </div>
                                <div class="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt class="text-sm font-medium text-gray-500 truncate">This Month</dt>
                                        <dd class="text-lg font-medium text-gray-900">KSH 8,500</dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                        
                        <div class="bg-white rounded-lg shadow p-6">
                            <div class="flex items-center">
                                <div class="flex-shrink-0">
                                    <div class="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                                        <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z"/>
                                            <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z"/>
                                        </svg>
                                    </div>
                                </div>
                                <div class="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt class="text-sm font-medium text-gray-500 truncate">Success Rate</dt>
                                        <dd class="text-lg font-medium text-gray-900">87%</dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Main Content Grid -->
                    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <!-- Primary Content -->
                        <div class="lg:col-span-2">
                            <div class="bg-white rounded-lg shadow-sm border border-gray-200 min-h-96">
                                <div class="p-6">
                                    <div class="flex items-center justify-between mb-6">
                                        <h3 class="text-lg font-medium text-gray-900">{currentNav?.title}</h3>
                                        <p class="text-sm text-gray-500">{currentNav?.subtitle}</p>
                                    </div>
                                    
                                    {#if activeTab === 'createPiggy'}
                                        <CreatePiggy />
                                    {:else if activeTab === 'myPiggy'}
                                        <MyPiggy />
                                    {:else if activeTab === 'invite'}
                                        <Invite />
                                    {:else if activeTab === 'groups'}
                                        <Groups />
                                    {/if}
                                </div>
                            </div>
                        </div>
                        
                        <!-- Sidebar Content -->
                        <div class="space-y-6">
                            <!-- Recent Activity -->
                            <div class="bg-white rounded-lg shadow-sm border border-gray-200">
                                <div class="p-6">
                                    <h3 class="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
                                    <div class="space-y-4">
                                        <div class="flex items-start space-x-3">
                                            <div class="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                                            <div class="flex-1">
                                                <p class="text-sm text-gray-900">Added KSH 2,500 to vacation fund</p>
                                                <p class="text-xs text-gray-500">2 hours ago</p>
                                            </div>
                                        </div>
                                        <div class="flex items-start space-x-3">
                                            <div class="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                                            <div class="flex-1">
                                                <p class="text-sm text-gray-900">Created new emergency fund</p>
                                                <p class="text-xs text-gray-500">1 day ago</p>
                                            </div>
                                        </div>
                                        <div class="flex items-start space-x-3">
                                            <div class="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                                            <div class="flex-1">
                                                <p class="text-sm text-gray-900">Reached 50% of laptop fund goal</p>
                                                <p class="text-xs text-gray-500">3 days ago</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Quick Actions -->
                            <div class="bg-white rounded-lg shadow-sm border border-gray-200">
                                <div class="p-6">
                                    <h3 class="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                                    <div class="space-y-3">
                                        <button class="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                                            <div class="flex items-center">
                                                <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                                    <svg class="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fill-rule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"/>
                                                    </svg>
                                                </div>
                                                <div class="ml-3">
                                                    <p class="text-sm font-medium text-gray-900">Add Money</p>
                                                    <p class="text-xs text-gray-500">Deposit to existing goal</p>
                                                </div>
                                            </div>
                                        </button>
                                        
                                        <button class="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                                            <div class="flex items-center">
                                                <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                                    <svg class="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                                        <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                                                        <path fill-rule="evenodd" d="M4 5a2 2 0 012-2v1a2 2 0 00-2 2v6a2 2 0 002 2h8a2 2 0 002-2V6a2 2 0 00-2-2V3a2 2 0 012-2 1 1 0 100-2H6a1 1 0 000 2z"/>
                                                    </svg>
                                                </div>
                                                <div class="ml-3">
                                                    <p class="text-sm font-medium text-gray-900">View Reports</p>
                                                    <p class="text-xs text-gray-500">Track your progress</p>
                                                </div>
                                            </div>
                                        </button>
                                        
                                        <button class="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                                            <div class="flex items-center">
                                                <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                                                    <svg class="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                                                        <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM9 18a3 3 0 100-6 3 3 0 000 6z"/>
                                                    </svg>
                                                </div>
                                                <div class="ml-3">
                                                    <p class="text-sm font-medium text-gray-900">Settings</p>
                                                    <p class="text-xs text-gray-500">Manage preferences</p>
                                                </div>
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Progress Overview -->
                            <div class="bg-white rounded-lg shadow-sm border border-gray-200">
                                <div class="p-6">
                                    <h3 class="text-lg font-medium text-gray-900 mb-4">Goal Progress</h3>
                                    <div class="space-y-4">
                                        <div>
                                            <div class="flex justify-between text-sm mb-1">
                                                <span class="text-gray-700">Vacation Fund</span>
                                                <span class="text-gray-900">75%</span>
                                            </div>
                                            <div class="w-full bg-gray-200 rounded-full h-2">
                                                <div class="bg-pink-600 h-2 rounded-full w-3/4"></div>
                                            </div>
                                        </div>
                                        
                                        <div>
                                            <div class="flex justify-between text-sm mb-1">
                                                <span class="text-gray-700">Emergency Fund</span>
                                                <span class="text-gray-900">45%</span>
                                            </div>
                                            <div class="w-full bg-gray-200 rounded-full h-2">
                                                <div class="bg-blue-600 h-2 rounded-full w-2/5"></div>
                                            </div>
                                        </div>
                                        
                                        <div>
                                            <div class="flex justify-between text-sm mb-1">
                                                <span class="text-gray-700">New Laptop</span>
                                                <span class="text-gray-900">20%</span>
                                            </div>
                                            <div class="w-full bg-gray-200 rounded-full h-2">
                                                <div class="bg-green-600 h-2 rounded-full w-1/5"></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    </div>
</div>