import { VENDORS } from './data';
import { makeParties, PartyPage } from './PartyPage';

export default function VendorsPage() {
  return <PartyPage title="Vendors" description="Service providers you pay: printing, hosting, couriers, agencies." noun="vendor" icon="store" initial={makeParties(VENDORS, ['Printing', 'IT services', 'Logistics', 'Marketing', 'Facilities', 'Professional services'], -1)} categories={['Printing', 'IT services', 'Logistics', 'Marketing', 'Facilities', 'Professional services']} balanceLabel="Payable" />;
}
