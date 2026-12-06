import type { Metadata } from 'next';
import { CheckoutFlow } from './CheckoutFlow';

export const metadata: Metadata = {
  title: 'Checkout',
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div style={{ paddingTop: '72px', minHeight: '100dvh' }}>
      <CheckoutFlow />
    </div>
  );
}
