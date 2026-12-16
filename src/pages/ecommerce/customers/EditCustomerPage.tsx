import { useSearchParams } from 'react-router-dom';
import { useCustomers } from '../data';
import { CustomerForm } from './CustomerForm';

/** Edit a customer: /ecommerce/customers/edit?id=c001. */
export default function EditCustomerPage() {
  const [params] = useSearchParams();
  const customers = useCustomers();
  const customer = customers.find((c) => c.id === params.get('id')) ?? customers[0]!;
  return <CustomerForm key={customer.id} customer={customer} />;
}
