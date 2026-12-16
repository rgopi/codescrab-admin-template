import { SUPPLIERS } from './data';
import { makeParties, PartyPage } from './PartyPage';

export default function SuppliersPage() {
  return <PartyPage title="Suppliers" description="Makers and mills that supply the products you sell." noun="supplier" icon="truck" initial={makeParties(SUPPLIERS, ['Textiles', 'Handicrafts', 'Home decor', 'Food', 'Toys'], -1)} categories={['Textiles', 'Handicrafts', 'Home decor', 'Food', 'Toys']} balanceLabel="Payable" />;
}
