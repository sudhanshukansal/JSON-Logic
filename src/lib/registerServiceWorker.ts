// Service Worker Registration

export function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('/service-worker.js', {
          scope: '/'
        });
        // console.log('ServiceWorker registration successful with scope: ', registration.scope);
        
        // Check for updates on page load
        registration.update();
        
        // Set up periodic updates
        setInterval(() => {
          registration.update();
          // console.log('Checking for service worker updates...');
        }, 60 * 60 * 1000); // Check every hour
      } catch (error) {
        console.error('ServiceWorker registration failed: ', error);
      }
    });
  }
}