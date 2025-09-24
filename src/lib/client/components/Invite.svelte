<script>
    let email = '';
    let message = 'Join my piggy bank savings group!';
    
    function sendInvite() {
        alert(`Invite sent to ${email}`);
        email = '';
    }
</script>

<div class="max-w-md mx-auto">
    <h2 class="text-2xl font-semibold mb-6">Invite Friends</h2>
    
    <div class="space-y-4">
        <div>
            <label class="block text-gray-700 mb-2">Friend's Email</label>
            <input 
                type="email" 
                bind:value={email}
                class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                placeholder="friend@example.com"
            />
        </div>
        
        <div>
            <label class="block text-gray-700 mb-2">Message</label>
            <textarea
                bind:value={message}
                class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                rows="3"
            ></textarea>
        </div>
        
        <button 
            on:click={sendInvite}
            class="mt-4 bg-pink-500 hover:bg-pink-600 text-white font-semibold py-3 px-4 rounded-lg shadow hover:shadow-md transition"
        >
            Send Invitation
        </button>
    </div>
    
    <div class="mt-8">
        <h3 class="font-medium text-gray-700 mb-3">Sent Invitations</h3>
        <div class="space-y-2">
            <!-- Sample invitations - replace with real data -->
            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span>friend1@example.com</span>
                <span class="text-sm text-gray-500">Pending</span>
            </div>
            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span>friend2@example.com</span>
                <span class="text-sm text-green-500">Accepted</span>
            </div>
        </div>
    </div>
</div>