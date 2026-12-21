const config = window.PELS_SANITY_CONFIG || {};
const statusNode = document.querySelector('#sanity-sync-status');

if (!/^[a-z0-9]{8}$/i.test(config.projectId || '') || config.projectId === 'YOUR_SANITY_PROJECT_ID') {
  if (statusNode) statusNode.textContent = 'Live data will appear after Sanity is connected.';
} else {
  connectSanity().catch((error) => {
    console.error('Sanity connection failed:', error);
    if (statusNode) statusNode.textContent = 'Could not connect to live data. Showing the saved estimates.';
  });
}

async function connectSanity() {
  const {createClient} = await import('https://esm.sh/@sanity/client@8');
  const client = createClient({
    projectId: config.projectId,
    dataset: config.dataset || 'production',
    apiVersion: '2026-10-21',
    useCdn: true,
  });
  const query = `{
    "budget": *[_type == "weddingBudget" && _id == "weddingBudget"][0] {
      items[]{name, "slug": slug.current, amountNGN, description, "imageUrl": image.asset->url}
    },
    "contributions": *[_type == "contribution" && status == "confirmed"] {
      amountNGN, itemSlug
    }
  }`;
  let syncTags = [];

  async function refresh(lastLiveEventId) {
    const response = await client.fetch(query, {}, {filterResponse: false, lastLiveEventId});
    syncTags = response.syncTags || [];
    window.pelsRenderSanityData(response.result || {});
    if (statusNode) statusNode.textContent = 'Live budget and verified contributions connected.';
  }

  await refresh();
  client.live.events().subscribe((event) => {
    if (event.type === 'message' && event.tags.some((tag) => syncTags.includes(tag))) {
      refresh(event.id).catch((error) => console.error('Could not refresh Sanity data:', error));
    } else if (event.type === 'restart' || event.type === 'reconnect') {
      syncTags = [];
      refresh().catch((error) => console.error('Could not refresh Sanity data:', error));
    }
  }, (error) => {
    console.error('Sanity live stream failed:', error);
    if (statusNode) statusNode.textContent = 'Live connection interrupted; reload to refresh the budget.';
  });
}
