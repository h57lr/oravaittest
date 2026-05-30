(async function() {
  try {
    const response = await fetch('/api/config');
    const config = await response.json();
    if (config.publishableKey) {
      console.log('Stripe initialized');
    }
  } catch (error) {
    console.log('Stripe config not available yet');
  }
})();
