import { DEMO_PLAN_ID } from '../services/api';

const KEY = 'mm.currentPlanId';

/** Plan activo del usuario. Se guarda en el navegador solo como comodidad. */
export function getCurrentPlanId(): string {
  try {
    return localStorage.getItem(KEY) ?? DEMO_PLAN_ID;
  } catch {
    return DEMO_PLAN_ID;
  }
}

export function setCurrentPlanId(id: string) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // Sin almacenamiento disponible: se usa el plan de demostración.
  }
}
