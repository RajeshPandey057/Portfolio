// Counts that a page was opened. Nothing is kept in the browser, and the number is new each time, so visits cannot be linked.
if (location.hostname === 'rajeshpandey.dev' && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl) {
  const from = document.referrer ? new URL(document.referrer).hostname : ''
  fetch('https://eu.i.posthog.com/i/v0/e/', { method: 'POST', keepalive: true, credentials: 'omit', body: JSON.stringify({
    api_key: 'phc_BC3te6JBTy6CrninE2jTuo6VK6WwmKJxTGqNzcRAmUVi', event: '$pageview', distinct_id: crypto.randomUUID(),
    properties: { product: 'portfolio', $host: location.hostname, $pathname: location.pathname, $referring_domain: from === location.hostname ? '' : from,
      $process_person_profile: false, $geoip_disable: true } }) }).catch(() => {})
}
