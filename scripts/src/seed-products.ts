import { getUncachableStripeClient } from './stripeClient.js';

async function createProducts() {
  try {
    const stripe = await getUncachableStripeClient();

    console.log('Checking for existing ScreenCraft Pro product...');
    const existing = await stripe.products.search({
      query: "name:'ScreenCraft Pro' AND active:'true'",
    });

    if (existing.data.length > 0) {
      const product = existing.data[0];
      console.log(`Product already exists: ${product.name} (${product.id})`);
      const prices = await stripe.prices.list({ product: product.id, active: true });
      for (const p of prices.data) {
        const interval = (p.recurring as { interval?: string } | null)?.interval ?? 'one-time';
        const amount = (p.unit_amount ?? 0) / 100;
        console.log(`  Price: $${amount}/${interval} → ${p.id}`);
      }
      return;
    }

    console.log('Creating ScreenCraft Pro product...');
    const product = await stripe.products.create({
      name: 'ScreenCraft Pro',
      description: 'All themes, all devices, AI headline suggestions, multi-locale translate.',
    });
    console.log(`Created: ${product.name} (${product.id})`);

    const monthly = await stripe.prices.create({
      product: product.id,
      unit_amount: 1200,
      currency: 'usd',
      recurring: { interval: 'month' },
    });
    console.log(`Monthly price: $12.00/month → ${monthly.id}`);

    const yearly = await stripe.prices.create({
      product: product.id,
      unit_amount: 9900,
      currency: 'usd',
      recurring: { interval: 'year' },
    });
    console.log(`Yearly price: $99.00/year → ${yearly.id}`);

    console.log('\nDone! Copy these price IDs into the frontend if needed.');
    console.log(`MONTHLY_PRICE_ID=${monthly.id}`);
    console.log(`YEARLY_PRICE_ID=${yearly.id}`);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Error:', msg);
    process.exit(1);
  }
}

createProducts();
