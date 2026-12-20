import { CheatsheetsView } from '@/components/app/CheatsheetsView';
import { getGeneratedCheatsheets } from '@/lib/app-catalog';

export const metadata = {
  title: 'Cheatsheets & Artifacts | Product From Scratch',
};

export default function CheatsheetsPage() {
  const items = getGeneratedCheatsheets();
  return <CheatsheetsView items={items} />;
}
