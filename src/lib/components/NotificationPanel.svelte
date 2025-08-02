<script>
    import { X, BellRing, Clock } from 'lucide-svelte';
    
    export let onClose;
    
    const notifications = [
      {
        id: 1,
        title: 'Loan Application Approved',
        message: 'Your home loan application has been approved by HDFC Bank.',
        time: '10 minutes ago',
        read: false,
      },
      {
        id: 2,
        title: 'Document Verification',
        message: 'Your KYC documents are pending verification. Please check status.',
        time: '1 hour ago',
        read: false,
      },
      {
        id: 3,
        title: 'New Loan Offer',
        message: 'New personal loan offer from SBI with 10.5% interest rate.',
        time: '3 hours ago',
        read: true,
      },
    ];
  </script>
  
  <div class="absolute right-0 top-12 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
    <div class="flex items-center justify-between p-4 border-b">
      <h3 class="font-semibold text-gray-900">Notifications</h3>
      <button on:click={onClose} class="text-gray-500 hover:text-gray-700">
        <X size={18} />
      </button>
    </div>
    
    <div class="max-h-96 overflow-y-auto">
      {#if notifications.length > 0}
        {#each notifications as notification (notification.id)}
          <div 
            class:bg-blue-50={!notification.read}
            class="p-4 border-b hover:bg-gray-50 transition-colors"
          >
            <div class="flex justify-between items-start">
              <h4 class="font-medium text-sm text-gray-900">{notification.title}</h4>
              {#if !notification.read}
                <span class="w-2 h-2 rounded-full bg-blue-600"></span>
              {/if}
            </div>
            <p class="text-sm text-gray-600 mt-1">{notification.message}</p>
            <div class="flex items-center mt-2 text-xs text-gray-500">
              <Clock size={12} class="mr-1" />
              {notification.time}
            </div>
          </div>
        {/each}
      {:else}
        <div class="flex flex-col items-center justify-center py-8 text-center">
          <BellRing size={32} class="text-gray-300 mb-2" />
          <p class="text-gray-500">No new notifications</p>
        </div>
      {/if}
    </div>
    
    <div class="p-3 text-center border-t">
      <button class="text-blue-600 text-sm font-medium hover:text-blue-800">
        Mark all as read
      </button>
    </div>
  </div>