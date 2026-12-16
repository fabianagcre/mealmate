import { useState } from 'react';
import { Icon } from '../components/Icon';
import { ProductThumb } from '../components/ProductThumb';
import { StoreLogo } from '../components/StoreLogo';
import { Button, ButtonLink, Card, ErrorState, PageHeader, SegmentedControl, Skeleton } from '../components/ui';
import { storeMeta } from '../lib/catalog';
import { PlanGate } from '../components/PlanGate';
import { money, pct, prettyName } from '../lib/format';
import { filterStores, shoppingProgress } from '../lib/shopping';
import { useShoppingList, useToggleItem } from '../services/queries';
import type { ShoppingList, StoreId } from '../services/types';

function listAsText(list: ShoppingList): string {
  return list.stores
    .map((s) => [`${storeMeta(s.store).name} (${money(s.subtotal_cents)})`, ...s.items.map((i) => `- ${i.product_name}, ${i.quantity}`)].join('\n'))
    .join('\n\n');
}

export default function Lista() {
  return <PlanGate>{(planId) => <ListaView planId={planId} />}</PlanGate>;
}

function ListaView({ planId }: { planId: string }) {
  const { data, isPending, error, refetch } = useShoppingList(planId);
  const toggle = useToggleItem(planId);
  const [filter, setFilter] = useState<StoreId | 'all'>('all');
  const [shared, setShared] = useState(false);

  if (isPending) return <Skeleton className="h-[600px]" />;
  if (error) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const { done, total } = shoppingProgress(data);
  const under = data.budget_cents - data.total_cents;

  async function share() {
    const text = listAsText(data!);
    try {
      if (navigator.share) await navigator.share({ title: 'Lista de compras · MealMate', text });
      else await navigator.clipboard.writeText(text);
      setShared(true);
    } catch {
      // El usuario canceló el diálogo de compartir.
    }
  }

  return (
    <>
      <PageHeader
        eyebrow={`Plan · ${data.stores.filter((s) => s.store !== 'referencia').length} supermercados`}
        eyebrowColor="#C4153C"
        title="Lista de compras"
        subtitle="Cada producto, en el supermercado donde sale más barato hoy."
        actions={
          <SegmentedControl
            label="Filtrar por supermercado"
            value={filter}
            onChange={setFilter}
            options={[{ value: 'all' as const, label: 'Todos' }, ...data.stores.map((s) => ({ value: s.store, label: storeMeta(s.store).name }))]}
          />
        }
      />

      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[3_1_520px] flex-col gap-5">
          {filterStores(data, filter).map((g) => {
            const meta = storeMeta(g.store);
            return (
              <Card key={g.store} className="overflow-hidden">
                <div className="flex items-center gap-3 border-b border-fill px-5 py-[18px]">
                  <StoreLogo store={g.store} height={40} />
                  <span className="min-w-0 flex-1">
                    <h2 className="m-0 text-[19px] font-bold tracking-title">{meta.name}</h2>
                    <span className="block text-[13px] text-ink-2">
                      {g.store === 'referencia' ? 'No encontrados en línea hoy · precio estimado' : `${g.items.length} productos`}
                    </span>
                  </span>
                  <span className="text-[19px] font-bold tracking-title whitespace-nowrap">{money(g.subtotal_cents)}</span>
                </div>
                <ul className="m-0 list-none px-2 pt-0 pb-2">
                  {g.items.map((it) => (
                    <li key={it.id} className="flex items-center border-b border-fog last:border-b-0">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={it.checked}
                        onClick={() => toggle.mutate({ item: it, value: !it.checked })}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 border-0 bg-transparent p-3 text-left text-ink transition active:scale-[0.99]"
                      >
                        <span
                          aria-hidden="true"
                          className={`flex size-6 flex-none items-center justify-center rounded-full ${
                            it.checked ? 'bg-mm-green transition-colors' : 'bg-white shadow-[inset_0_0_0_1.5px_#C7C7CC] transition-colors'
                          }`}
                        >
                          {it.checked && <span className="pop flex"><Icon name="check" size={13} strokeWidth={3.5} color="#FFFFFF" /></span>}
                        </span>
                        <ProductThumb src={it.image_url} alt={it.product_name} size={60} />
                        <span className="min-w-0 flex-1">
                          <span className={`block text-base font-semibold ${it.checked ? 'text-ink-3 line-through' : ''}`}>{it.ingredient}</span>
                          <span className="block truncate text-[14px] text-ink-2">{prettyName(it.product_name)}</span>
                          <span className="block text-[13px] text-ink-3">
                            {it.quantity}
                            {it.stale && <span className="text-mm-tangerine-ink">, precio desactualizado</span>}
                            {it.reference && <span className="text-mm-tangerine-ink">, precio estimado</span>}
                          </span>
                        </span>
                        {it.on_sale && (
                          <span className="flex-none rounded-full bg-[#FFEBEF] px-2.5 py-1 text-xs font-semibold text-mm-raspberry-ink">Oferta</span>
                        )}
                        <span className={`w-16 flex-none text-right text-base font-semibold whitespace-nowrap ${it.checked ? 'text-ink-3' : ''}`}>
                          {money(it.price_cents)}
                        </span>
                      </button>
                      {it.url ? (
                        <a
                          href={it.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Ver ${it.ingredient.toLowerCase()} en ${meta.name}`}
                          title={`Ver en ${meta.name}`}
                          className="mr-2 flex size-9 flex-none items-center justify-center rounded-full text-ink-3 transition hover:bg-fill hover:text-mm-link"
                        >
                          <Icon name="external" size={17} />
                        </a>
                      ) : (
                        <span className="mr-2 size-9 flex-none" />
                      )}
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>

        <aside className="flex min-w-0 flex-[2_1_300px] flex-col gap-4">
          <Card dark className="rounded-card-lg p-[26px]">
            <div className="text-[15px] text-ink-dark-2">Total estimado</div>
            <div className="text-[64px] leading-none font-bold tracking-tightest">{money(data.total_cents)}</div>
            <div className={`mt-2 text-[15px] font-semibold ${under >= 0 ? 'text-mm-green' : 'text-[#FF8FA3]'}`}>
              {under >= 0 ? `${money(under)} por debajo de tu presupuesto` : `${money(-under)} por encima de tu presupuesto`}
            </div>
            <div aria-hidden="true" className="mt-[22px] flex h-2 gap-0.5 overflow-hidden rounded-full bg-graphite-2">
              {data.stores.map((s) => (
                <span key={s.store} className="grow-x" style={{ width: `${(s.subtotal_cents / data.total_cents) * 100}%`, background: storeMeta(s.store).color }} />
              ))}
            </div>
            <ul className="mt-3.5 mb-0 flex list-none flex-col gap-2.5 p-0">
              {data.stores.map((s) => (
                <li key={s.store} className="flex items-center gap-2.5 text-[15px]">
                  <span className="size-2.5 rounded-full" style={{ background: storeMeta(s.store).color }} />
                  <span className="flex-1">{storeMeta(s.store).name}</span>
                  <span className="font-semibold">{money(s.subtotal_cents)}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="p-[22px]">
            <div className="flex justify-between text-[15px]">
              <span className="font-semibold" id="progress-label">Progreso de compra</span>
              <span className="text-ink-2">
                {done} de {total}
              </span>
            </div>
            <div
              role="progressbar"
              aria-labelledby="progress-label"
              aria-valuenow={pct(done, total)}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-2.5 h-2 overflow-hidden rounded-full bg-fill"
            >
              <div className="h-full rounded-full bg-mm-green transition-[width] duration-500" style={{ width: `${pct(done, total)}%` }} />
            </div>
            <p className="mt-3 mb-0 text-[13px] text-ink-2">Toca un producto para marcarlo como comprado.</p>
          </Card>
          <ButtonLink to="/app/comparador" size="lg">Comparar supermercados</ButtonLink>
          <Button variant="secondary" size="lg" onClick={share}>
            <Icon name="share" size={18} />
            {shared ? 'Lista copiada' : 'Compartir lista'}
          </Button>
        </aside>
      </div>
    </>
  );
}
