import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { BackgroundOrbs } from '@/components/magic/BackgroundOrbs';
import { Container } from '@/components/common/Container';
import { VaultsClient } from '@/components/features/pools/VaultsClient';

export const metadata: Metadata = {
  title: 'Pools',
  description:
    'Lending vaults live on Arc Mainnet — Morpho, Veda and more — with current APY and deposits from Circle Earn Kit.',
};

export default function PoolsPage() {
  return (
    <>
      <BackgroundOrbs />
      <Navbar />
      <main className="pt-28 pb-24">
        <Container>
          <VaultsClient />
        </Container>
      </main>
      <Footer />
    </>
  );
}
