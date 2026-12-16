import { useSearchParams } from 'react-router-dom';
import { useOrders } from '../data';
import { OrderForm } from './OrderForm';

/** Edit an order: /ecommerce/orders/edit?id=o001. Opens the latest open order when no id is given. */
export default function EditOrderPage() {
  const [params] = useSearchParams();
  const orders = useOrders();
  const order = orders.find((o) => o.id === params.get('id')) ?? orders.find((o) => o.status === 'Processing') ?? orders[0]!;
  return <OrderForm key={order.id} order={order} />;
}
