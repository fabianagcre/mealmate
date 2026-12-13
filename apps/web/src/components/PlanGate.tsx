import type { ReactNode } from 'react';
import { useCurrentPlanId } from '../lib/current-plan';
import { ButtonLink, Card, Skeleton } from './ui';

/** Muestra la pantalla solo si hay un plan; si no, invita a crear el primero. */
export function PlanGate({ children }: { children: (planId: string) => ReactNode }) {
  const { planId, loading } = useCurrentPlanId();
  if (loading) return <Skeleton className="h-[480px]" />;
  if (!planId) return <NoPlan />;
  return <>{children(planId)}</>;
}

export function NoPlan() {
  return (
    <Card className="flex flex-col items-start gap-3 p-8">
      <h1 className="m-0 text-[32px] font-bold tracking-display">Todavía no tienes un plan.</h1>
      <p className="m-0 text-[17px] text-ink-2">Dinos tu presupuesto y armamos el menú, las recetas y la compra con precios de hoy.</p>
      <ButtonLink to="/app/nuevo-plan" className="mt-2">Crear mi primer plan</ButtonLink>
    </Card>
  );
}
