import { useEffect, useState } from 'react';

/** Loads one demo dataset on demand (a separate chunk), for local and hybrid dropdowns. */
const loaders = {
  countries: () => import('./data/countries.json'),
  states: () => import('./data/states.json'),
  cities: () => import('./data/cities.json'),
  employees: () => import('./data/employees.json'),
  customers: () => import('./data/customers.json'),
  products: () => import('./data/products.json'),
};
export type DatasetName = keyof typeof loaders;
export type DatasetRow = Record<string, string | number>;

export function useDataset(name: DatasetName, limit?: number): DatasetRow[] {
  const [rows, setRows] = useState<DatasetRow[]>([]);
  useEffect(() => {
    let live = true;
    void loaders[name]().then((m) => live && setRows((m.default as DatasetRow[]).slice(0, limit)));
    return () => {
      live = false;
    };
  }, [name, limit]);
  return rows;
}
