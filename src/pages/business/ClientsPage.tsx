import { CLIENTS } from './data';
import { makeParties, PartyPage } from './PartyPage';

export default function ClientsPage() {
  return <PartyPage title="Clients" description="Businesses you sell to, with contacts, terms and what they owe." noun="client" icon="briefcase" initial={makeParties(CLIENTS, ['Corporate', 'Hospitality', 'Education', 'Retail', 'Events'], 1)} categories={['Corporate', 'Hospitality', 'Education', 'Retail', 'Events']} balanceLabel="Receivable" />;
}
