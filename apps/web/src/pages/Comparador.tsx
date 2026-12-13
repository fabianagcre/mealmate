import { useState } from 'react';
import { ButtonLink, Card, ErrorState, PageHeader, SegmentedControl, Skeleton } from '../components/ui';
import { storeMeta } from '../lib/catalog';
import { PlanGate } from '../components/PlanGate';
import { money, moneyShort, priceTimestamp } from '../lib/format';
import { itemSpread, savingsVsCheapestSingle, winsByStore } from '../lib/shopping';
import { useComparison } from '../services/queries';
import type { StoreId } from '../services/types';

const CATEGORY_GROUPS: Record<string, string[]> = {
  Carnes: ['Carnes', 'Huevos'],
  Despensa: ['Despensa', 'Granos', 'Bebidas', 'Panadería', 'Especias', 'Lácteos'],
  Verduras: ['Verduras', 'Frutas'],
};

export default function Comparador() {
  return <PlanGate>{(planId) => <ComparadorView planId={planId} />}</PlanGate>;
}

function ComparadorView({ planId }: { planId: string }) {
  const { data, isPending, error, refetch } = useComparison(planId);
  const [cat, setCat] = useState('Todo');

  if (isPending) return <Skeleton className="h-[600px]" />;
  if (error) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const storeIds = [...new Set([...data.single_store.map((s) => s.store), ...data.recommended.stores])];
  const realStores = storeIds.filter((s) => s !== 'referencia');
  const rows = [
    { key: 'mealmate', label: 'MealMate', total: data.recommended.total_cents, color: '#30D158', bold: true },
    ...data.single_store.map((s) => ({
      key: s.store,
      label: storeMeta(s.store).name + (s.complete ? '' : ` (faltan ${s.missing ?? '?'})`),
      total: s.total_cents,
      color: s.total_cents > data.budget_cents ? '#FF375F' : '#636366',
      bold: false,
    })),
  ];
  const scale = Math.max(data.budget_cents, ...rows.map((r) => r.total)) * 1.08;
  const overBudget = data.single_store.filter((s) => s.total_cents > data.budget_cents).map((s) => storeMeta(s.store).name);
  const wins = winsByStore(data);
  const save = savingsVsCheapestSingle(data);
  const items = data.items.filter((i) => cat === 'Todo' || (CATEGORY_GROUPS[cat] ?? []).includes(i.category));

  return (
    <>
      <PageHeader
        eyebrow={data.prices_updated_at ? `Precios consultados el ${priceTimestamp(data.prices_updated_at)}` : 'Sin precios en línea todavía · precios de referencia'}
        eyebrowColor="#0E7490"
        title={
          save > 0
            ? `Combinar tiendas te ahorra ${money(save)}.`
            : data.single_store.some((s) => s.complete)
              ? 'Una sola tienda es tu mejor opción.'
              : 'Así se reparte tu compra entre tiendas.'
        }
        subtitle={`Tu canasta de ${data.items.length} productos, comprada completa en cada supermercado o repartida donde cada cosa es más barata.`}
      />

      <Card dark className="flex flex-wrap items-center gap-7 rounded-card-lg p-6 sm:p-7">
        <div className="min-w-0 flex-[1_1_240px]">
          <div className="inline-flex items-center gap-2 rounded-full bg-[rgba(48,209,88,0.16)] px-3 py-1.5 text-[13px] font-semibold text-mm-green">Recomendado</div>
          <div className="mt-3 text-[15px] text-ink-dark-2">Combinación MealMate</div>
          <div className="text-[clamp(56px,6vw,76px)] leading-none font-bold tracking-tightest">{money(data.recommended.total_cents)}</div>
          <div className="mt-2 text-[15px] text-ink-dark-2">{storeIds.map((s) => storeMeta(s).name).join(' + ')}</div>
        </div>
        <div className="min-w-0 flex-[2_1_420px]">
          <ul className="m-0 flex list-none flex-col gap-3.5 p-0" aria-label="Total por tienda">
            {rows.map((r) => (
              <li key={r.key} className="flex items-center gap-3.5">
                <span className={`w-[150px] flex-none text-[15px] ${r.bold ? 'font-bold' : 'font-medium'}`}>{r.label}</span>
                <div className="relative h-7 flex-1 rounded-lg bg-graphite">
                  <div className="h-full rounded-lg" style={{ width: `${(r.total / scale) * 100}%`, background: r.color }} />
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -bottom-1 border-l-2 border-dashed border-mm-raspberry"
                    style={{ left: `${(data.budget_cents / scale) * 100}%` }}
                  />
                </div>
                <span className="w-[76px] flex-none text-right text-base font-semibold whitespace-nowrap">{money(r.total)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center gap-2 text-[13px] text-ink-dark-2">
            <span className="w-3.5 border-t-2 border-dashed border-mm-raspberry" />
            Tu presupuesto: {moneyShort(data.budget_cents)}.
            {overBudget.length > 0 && ` ${overBudget.join(' y ')} completo lo supera.`}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
        {realStores.map((s) => (
          <div key={s} className="rounded-[22px] bg-white p-5">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-[9px] text-[13px] font-bold text-white" style={{ background: storeMeta(s).color }}>
                {storeMeta(s).initials}
              </span>
              <span className="text-[17px] font-bold tracking-[-0.02em]">{storeMeta(s).name}</span>
            </div>
            <div className="mt-3.5 text-[13px] text-ink-2">Más barato en</div>
            <div className="text-[28px] font-bold tracking-[-0.04em]">
              {wins[s] ?? 0} {wins[s] === 1 ? 'producto' : 'productos'}
            </div>
            <div className="mt-0.5 text-[13px] text-ink-2">de {data.items.length} de tu canasta</div>
          </div>
        ))}
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="m-0 text-[21px] font-bold tracking-title">Precio por producto</h2>
          <SegmentedControl
            label="Categoría"
            size="sm"
            value={cat}
            onChange={setCat}
            options={['Todo', ...Object.keys(CATEGORY_GROUPS)].map((c) => ({ value: c, label: c }))}
          />
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-[15px]">
            <thead>
              <tr className="text-right text-[13px] text-ink-2">
                <th scope="col" className="px-2 py-2.5 text-left font-medium">Producto</th>
                {storeIds.map((s) => (
                  <th key={s} scope="col" className="px-2 py-2.5 font-medium">{storeMeta(s).name}</th>
                ))}
                <th scope="col" className="px-2 py-2.5 font-medium">Diferencia</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.ingredient} className="border-t border-fill">
                  <th scope="row" className="px-2 py-3 text-left font-medium">
                    <span className="block">{it.ingredient}</span>
                    <span className="block text-[13px] font-normal text-ink-2">{it.quantity}</span>
                  </th>
                  {storeIds.map((s: StoreId) => {
                    const v = it.prices[s];
                    const best = s === it.best;
                    return (
                      <td key={s} className="px-2 py-3 text-right whitespace-nowrap">
                        <span
                          className={`relative inline-block rounded-full px-2.5 py-1 ${best ? 'bg-[#E3F9E8] font-bold text-mm-green-ink' : 'text-ink'}`}
                        >
                          {v === undefined ? '—' : money(v)}
                          {best && <span className="sr-only"> (más barato)</span>}
                        </span>
                      </td>
                    );
                  })}
                  <td className="px-2 py-3 text-right font-semibold whitespace-nowrap text-mm-raspberry-ink">
                    {Object.keys(it.prices).length > 1 ? money(itemSpread(it.prices)) : <span className="font-normal text-ink-3">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3.5 mb-0 text-xs text-ink-3">
          En verde, el más barato de cada producto para la cantidad que necesitas, redondeada a la presentación que vende cada tienda. Precios referenciales tomados de las tiendas en línea.
        </p>
      </Card>

      <div className="flex flex-wrap justify-end gap-2.5">
        <ButtonLink to="/app/lista" variant="secondary">Volver a la lista</ButtonLink>
        <ButtonLink to="/app">Usar combinación recomendada</ButtonLink>
      </div>
    </>
  );
}
