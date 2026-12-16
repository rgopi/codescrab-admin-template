import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../data';
import { ProductForm } from './ProductForm';

/** Edit a product: /ecommerce/products/edit?id=p001. Opens the first product when no id is given. */
export default function EditProductPage() {
  const [params] = useSearchParams();
  const products = useProducts();
  const product = products.find((p) => p.id === params.get('id')) ?? products[0]!;
  // key resets the form when moving between products.
  return <ProductForm key={product.id} product={product} />;
}
