import { createFileRoute } from '@tanstack/react-router';
import { GardenPage } from '@/components/garden-page';
import { readAddress } from '@/lib/address';

export const Route = createFileRoute('/{-$locale}/')({
  validateSearch: readAddress,
  component: HomeRoute,
});

function HomeRoute() {
  return <GardenPage address={Route.useSearch()} />;
}
