import { Link } from 'react-router';
import { Icon } from '../components/Icon';
import type { IconName } from '../components/icons';
import { Logo } from '../components/Logo';
import { Plate } from '../components/Plate';
import { ButtonLink } from '../components/ui';

const PREVIEW = [
  { meal: 'Desayuno', dish: 'Avena con guineo', id: 'avena-guineo', price: '$0.27' },
  { meal: 'Almuerzo', dish: 'Arroz con pollo', id: 'arroz-con-pollo', price: '$1.41' },
  { meal: 'Cena', dish: 'Tortilla de papa', id: 'tortilla-vegetales', price: '$0.86' },
];

/** Es una secuencia real: por eso lleva números. */
const STEPS: { title: string; text: string; icon: IconName }[] = [
  { title: 'Dinos tu presupuesto', text: 'Monto, días, personas, lo que no puedes comer y qué tienes en la cocina.', icon: 'wallet' },
  { title: 'Recibe tu menú', text: 'Tres comidas al día con recetas paso a paso y nutrición estimada.', icon: 'fork' },
  { title: 'Compra lo justo', text: 'La cantidad exacta de cada cosa, en el supermercado donde sale más barata.', icon: 'cart' },
];

const COMPARE = [
  { store: 'Combinadas', total: '$83.94', w: '70%', best: true },
  { store: 'Solo Riba Smith', total: '$100.01', w: '83%' },
  { store: 'Solo Super 99', total: '$101.35', w: '84%' },
];

const STORES = [
  { id: 'super-99', name: 'Super 99', logo: '/stores/super-99.png', h: 52 },
  { id: 'riba-smith', name: 'Riba Smith', logo: '/stores/riba-smith.png', h: 42 },
];

const SPEND = [62, 78, 55, 84, 70, 66, 58];

export default function Landing() {
  return (
    <div className="bg-fog text-ink">
      <header className="sticky top-0 z-10 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-[1120px] items-center justify-between gap-6 px-6">
          <Logo size={30} />
          <nav aria-label="Secciones" className="hidden gap-7 text-[15px] sm:flex">
            <a href="#como" className="text-ink-2 no-underline hover:text-ink">Cómo funciona</a>
            <a href="#tiendas" className="text-ink-2 no-underline hover:text-ink">Supermercados</a>
            <Link to="/acceso" className="text-ink-2 no-underline hover:text-ink">Iniciar sesión</Link>
          </nav>
          <ButtonLink to="/acceso?modo=registro" size="sm" className="h-10 px-4">
            Crear mi plan
          </ButtonLink>
        </div>
      </header>

      <section className="mx-auto grid max-w-[1120px] items-center gap-14 px-6 pt-16 pb-20 lg:grid-cols-[1.1fr_1fr] lg:pt-24">
        <div>
          <h1 className="m-0 text-[clamp(48px,7vw,88px)] leading-[0.95] font-extrabold tracking-[-0.04em]">
            Come mejor.
            <br />
            Gasta menos.
          </h1>
          <p className="mt-6 mb-0 max-w-[34ch] text-[20px] leading-[1.5] text-ink-2">
            Dinos cuánto puedes gastar y qué tienes en la cocina. MealMate arma el menú de la semana y la compra más barata entre
            Super 99 y Riba Smith, con precios de hoy.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-5">
            <ButtonLink to="/acceso?modo=registro" size="lg">
              Crear mi plan gratis
            </ButtonLink>
            <a href="#como" className="text-[17px] font-semibold text-mm-green-ink no-underline hover:underline">
              Ver cómo funciona
            </a>
          </div>
        </div>

        <div className="ticket mx-auto w-full max-w-[420px] px-7 pt-9 pb-10 drop-shadow-[0_2px_2px_rgba(19,37,28,0.16)]" aria-label="Ejemplo de un plan">
          <div className="flex items-baseline justify-between">
            <span className="font-display text-[18px] font-bold">Plan de 7 días</span>
            <span className="text-[13px] text-ink-3">3 personas</span>
          </div>
          <ul className="mt-5 mb-0 flex list-none flex-col gap-4 p-0">
            {PREVIEW.map((p) => (
              <li key={p.id} className="flex items-center gap-3">
                <span className="w-14 flex-none">
                  <Plate recipeId={p.id} label={p.dish} radius={10} palette={{ bg: '#F1F5F0' }} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] text-ink-3">{p.meal}</span>
                  <span className="block text-[16px] font-semibold">{p.dish}</span>
                </span>
                <span className="text-[15px] text-ink-2">{p.price}</span>
              </li>
            ))}
          </ul>
          <div className="my-5 border-t-2 border-dashed border-line-2" />
          <div className="flex justify-between text-[15px] text-ink-2">
            <span>Presupuesto</span>
            <span>$150.00</span>
          </div>
          <div className="mt-2 flex justify-between text-[15px] text-ink-2">
            <span>Costo del plan</span>
            <span>$83.94</span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <span className="text-[15px] font-semibold">Te sobran</span>
            <span className="font-display text-[40px] leading-none font-extrabold tracking-[-0.03em] text-mm-tangerine-ink">$66.06</span>
          </div>
        </div>
      </section>

      <section id="como" className="border-y border-line bg-white">
        <div className="mx-auto max-w-[1120px] px-6 py-20">
          <h2 className="m-0 max-w-[18ch] text-[clamp(34px,4vw,52px)] leading-[1.04] font-extrabold tracking-[-0.03em]">
            Una semana resuelta en tres pasos.
          </h2>
          <ol className="mt-12 mb-0 grid list-none gap-10 p-0 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-mm-green font-display text-[18px] font-bold text-white">
                    {i + 1}
                  </span>
                  <Icon name={s.icon} size={22} color="#1F7A4D" />
                </div>
                <h3 className="mt-5 mb-0 text-[22px] font-bold tracking-[-0.02em]">{s.title}</h3>
                <p className="mt-2 mb-0 max-w-[32ch] text-[17px] leading-relaxed text-ink-2">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-6 py-20">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex min-h-[340px] flex-col justify-between gap-6 rounded-card-lg border border-line bg-white p-9">
            <div>
              <h3 className="m-0 text-[30px] leading-[1.08] font-extrabold tracking-[-0.03em]">Nunca por encima de tu límite.</h3>
              <p className="mt-3 mb-0 text-[17px] text-ink-2">Si no alcanza, te decimos cuánto falta en vez de armar un plan que no puedes pagar.</p>
            </div>
            <div className="flex h-[110px] items-end gap-2.5" aria-hidden="true">
              {SPEND.map((v, i) => (
                <div key={i} className="flex-1 rounded-[6px]" style={{ height: `${v}%`, background: i === 3 ? '#1F7A4D' : '#DCE5DE' }} />
              ))}
            </div>
          </div>
          <div className="flex min-h-[340px] flex-col gap-6 rounded-card-lg border border-line bg-white p-9">
            <div>
              <h3 className="m-0 text-[30px] leading-[1.08] font-extrabold tracking-[-0.03em]">Recetas para tu cocina.</h3>
              <p className="mt-3 mb-0 text-[17px] text-ink-2">¿Solo estufa y microondas? El menú se arma con lo que tienes.</p>
            </div>
            <div className="mt-auto grid grid-cols-3 gap-3">
              <Plate recipeId="sancocho" label="Sancocho" radius={14} palette={{ bg: '#F1F5F0' }} />
              <Plate recipeId="ensalada-garbanzos" label="Ensalada de garbanzos" radius={14} palette={{ bg: '#F1F5F0' }} />
              <Plate recipeId="lentejas-arroz-maduro" label="Lentejas con arroz" radius={14} palette={{ bg: '#F1F5F0' }} />
            </div>
          </div>
          <div className="flex min-h-[300px] flex-col justify-between gap-4 rounded-card-lg border border-mm-tangerine/40 bg-mm-mango-soft p-9">
            <h3 className="m-0 text-[30px] leading-[1.08] font-extrabold tracking-[-0.03em]">Lo que sobra es tuyo.</h3>
            <div>
              <div className="font-display text-[clamp(56px,7vw,84px)] leading-[0.9] font-extrabold tracking-[-0.04em] text-mm-tangerine-ink">$66.06</div>
              <p className="mt-3 mb-0 text-[17px] leading-relaxed text-ink-2">quedaron libres en un plan real de 7 días para 3 personas con $150.</p>
            </div>
          </div>
          <div className="rounded-card-lg border border-line bg-white p-9">
            <h3 className="m-0 text-[30px] leading-[1.08] font-extrabold tracking-[-0.03em]">La misma compra, tienda por tienda.</h3>
            <div className="mt-7 flex flex-col gap-4">
              {COMPARE.map((c) => (
                <div key={c.store} className="grid grid-cols-[120px_1fr_70px] items-center gap-3 text-[15px]">
                  <span className={c.best ? 'font-semibold' : ''}>{c.store}</span>
                  <div className="h-2.5 overflow-hidden rounded-full bg-fill">
                    <div className="h-full rounded-full" style={{ width: c.w, background: c.best ? '#1F7A4D' : '#B9C6BD' }} />
                  </div>
                  <span className="text-right font-semibold">{c.total}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="tiendas" className="border-y border-line bg-white px-6 py-16 text-center">
        <p className="m-0 text-[17px] text-ink-2">Precios consultados en</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-16 gap-y-6">
          {STORES.map((s) => (
            <img key={s.id} src={s.logo} alt={s.name} style={{ height: s.h }} className="w-auto object-contain" />
          ))}
        </div>
        <p className="mt-6 mb-0 text-[13px] text-ink-3">Precios referenciales tomados de sus tiendas en línea.</p>
      </section>

      <section className="bg-mm-green-soft px-6 py-24 text-center">
        <h2 className="mx-auto my-0 max-w-[16ch] text-[clamp(38px,5vw,64px)] leading-[1.02] font-extrabold tracking-[-0.03em]">
          Tu próxima semana ya tiene plan.
        </h2>
        <ButtonLink to="/acceso?modo=registro" size="lg" className="mt-9">
          Crear mi plan gratis
        </ButtonLink>
        <p className="mt-4 mb-0 text-sm text-ink-2">Sin tarjeta. Tu primer plan en menos de un minuto.</p>
      </section>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-[1120px] flex-wrap justify-between gap-x-6 gap-y-3 px-6 py-6 text-[13px] text-ink-2">
          <span>© 2026 MealMate. Proyecto académico de la UTP, Ciudad de Panamá.</span>
          <span className="flex gap-5">
            <a href="#como" className="text-ink-2 no-underline hover:text-ink">Privacidad</a>
            <a href="#como" className="text-ink-2 no-underline hover:text-ink">Términos</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
