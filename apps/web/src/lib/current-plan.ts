import { DEMO_PLAN_ID } from '../services/api';
import { useMe } from '../services/queries';

const KEY = 'mm.currentPlanId';

/** Plan activo guardado en el navegador (solo como comodidad). */
export function getStoredPlanId(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setCurrentPlanId(id: string) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // Sin almacenamiento disponible: se usa el último plan que informe la API.
  }
}

/** Plan a mostrar: el elegido en este navegador o, si no hay, el último de la API. */
export function useCurrentPlanId(): { planId: string | null; loading: boolean } {
  const stored = getStoredPlanId();
  const me = useMe();
  if (stored) return { planId: stored, loading: false };
  if (DEMO_PLAN_ID) return { planId: DEMO_PLAN_ID, loading: false };
  return { planId: me.data?.current_plan_id ?? null, loading: me.isPending };
}
