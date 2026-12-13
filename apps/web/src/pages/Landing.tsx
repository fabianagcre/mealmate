import { Link } from 'react-router';
import { IconTile } from '../components/Icon';
import type { IconName } from '../components/icons';
import { Logo } from '../components/Logo';
import { Plate } from '../components/Plate';
import { Rings } from '../components/Ring';
import { ButtonLink } from '../components/ui';

const PREVIEW = [
  { meal: 'Desayuno', dish: 'Avena con guineo', id: 'avena-guineo' },
  { meal: 'Almuerzo', dish: 'Arroz con pollo', id: 'arroz-con-pollo' },
  { meal: 'Cena', dish: 'Tortilla de vegetales', id: 'tortilla-vegetales' },
];

const STEPS: { title: string; text: string; bg: string; icon: IconName }[] = [
  { title: 'Define tu presupuesto', text: 'Monto, días, personas, preferencias, alergias y electrodomésticos.', bg: '#30D158', icon: 'wallet' },
  { title: 'Recibe tu menú', text: 'Tres comidas al día con recetas paso a paso y nutrición estimada.', bg: '#FF9F0A', icon: 'fork' },
  { title: 'Compra lo justo', text: 'Cantidades exactas y el supermercado donde cada cosa sale más barata.', bg: '#FF375F', icon: 'cart' },
];

const SPEND = [62, 78, 55, 84, 70, 66, 58];
const COMPARE = [
  { store: 'Combinadas', total: '$83.94', w: '70%', best: true },
  { store: 'Super 99', total: '$101.35', w: '84%' },
  { store: 'Riba Smith', total: '$100.01', w: '83%' },
];
const STORES = [
  { id: 'super-99', name: 'Super 99', logo: '/stores/super-99.png', h: 56 },
  { id: 'riba-smith', name: 'Riba Smith', logo: '/stores/riba-smith.png', h: 44 },
];
/** Tiendas que todavía no tienen scraping: se muestran aparte para no prometer precios que no se consultan. */
const SOON = [
  { id: 'el-rey', name: 'El Rey', logo: '/stores/el-rey.png', h: 48 },
  { id: 'xtra', name: 'Xtra', logo: '/stores/xtra.png', h: 52 },
];

export default function Landing() {
  return (
    <div className="bg-white text-ink">
      <div className="overflow-hidden bg-black text-fog">
        <header className="glass sticky top-0 z-10 border-b border-white/10 bg-[rgba(22,22,23,0.8)]">
          <div className="mx-auto flex min-h-14 max-w-[1100px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6">
            <Logo dark size={28} />
            <nav aria-label="Secciones" className="hidden gap-7 text-[13px] sm:flex">
              <a href="#como" className="text-[#D2D2D7] no-underline hover:text-white">Cómo funciona</a>
              <a href="#funciones" className="text-[#D2D2D7] no-underline hover:text-white">Funciones</a>
              <a href="#super" className="text-[#D2D2D7] no-underline hover:text-white">Supermercados</a>
              <Link to="/acceso" className="text-[#D2D2D7] no-underline hover:text-white">Iniciar sesión</Link>
            </nav>
            <ButtonLink to="/acceso?modo=registro" size="sm">Empezar</ButtonLink>
          </div>
        </header>

        <section className="mx-auto max-w-[1100px] px-6 pt-20 text-center sm:pt-[88px]">
          <p className="m-0 text-[19px] font-semibold text-mm-tangerine">Precios reales de supermercados en Panamá</p>
          <h1 className="mt-3.5 mb-0 text-[clamp(52px,8vw,104px)] leading-[0.98] font-bold tracking-[-0.05em]">
            Come mejor.
            <br />
            <span className="text-gradient-hero">Gasta menos.</span>
          </h1>
          <p className="mx-auto mt-6 mb-0 max-w-[660px] text-[19px] leading-[1.45] text-ink-dark-2 sm:text-[21px]">
            Dinos tu presupuesto, los días y lo que tienes en la cocina. MealMate arma el menú, las recetas y la compra más barata
            entre supermercados.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
            <ButtonLink to="/acceso?modo=registro" size="lg">Crear mi plan gratis</ButtonLink>
            <a href="#como" className="text-[17px] text-[#2997FF] no-underline hover:text-[#5AB0FF]">Ver cómo funciona ›</a>
          </div>

          <div className="relative mx-auto mt-[72px] max-w-[1000px]">
            <div
              aria-hidden="true"
              className="absolute inset-x-[10%] top-[10%] -bottom-[10%] blur-[30px]"
              style={{ background: 'radial-gradient(closest-side, rgba(48,209,88,0.45), rgba(10,132,255,0.18) 60%, rgba(0,0,0,0))' }}
            />
            <div className="relative rounded-t-[28px] border border-b-0 border-white/10 bg-graphite p-5 text-left">
              <div className="mb-[18px] flex gap-2" aria-hidden="true">
                <span className="size-3 rounded-full bg-[#FF5F57]" />
                <span className="size-3 rounded-full bg-[#FEBC2E]" />
                <span className="size-3 rounded-full bg-[#28C840]" />
              </div>
              <div className="flex flex-wrap gap-4">
                <div className="flex min-w-0 flex-[1_1_240px] items-center gap-4 rounded-[20px] bg-graphite-2 p-5">
                  <Rings size={104} stroke={16} values={[0.88, 0.74, 0.6]} label="Anillos del plan" />
                  <div>
                    <div className="text-[13px] text-ink-dark-2">Plan de 7 días</div>
                    <div className="text-[34px] font-bold tracking-[-0.04em]">$83.94</div>
                    <div className="text-[13px] font-semibold text-mm-green">de $150 disponibles</div>
                  </div>
                </div>
                <div className="grid min-w-0 flex-[2_1_420px] grid-cols-3 gap-3">
                  {PREVIEW.map((p) => (
                    <div key={p.id} className="rounded-[20px] bg-graphite-2 p-2.5">
                      <Plate recipeId={p.id} label={p.dish} radius={14} palette={{ bg: '#3A3A3C' }} />
                      <div className="mt-2 text-xs text-ink-dark-2">{p.meal}</div>
                      <div className="text-sm font-semibold">{p.dish}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section id="como" className="mx-auto max-w-[1100px] px-6 pt-28 pb-12 text-center">
        <h2 className="m-0 text-[clamp(40px,5vw,64px)] leading-[1.02] font-bold tracking-display">Así de simple.</h2>
        <p className="mx-auto mt-3.5 mb-0 max-w-[620px] text-[21px] leading-[1.45] text-ink-2">
          Tres pasos y una semana resuelta: comida, recetas y compra.
        </p>
        <div className="mt-14 grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-10 text-left">
          {STEPS.map((s) => (
            <div key={s.title}>
              <IconTile name={s.icon} bg={s.bg} size={56} radius={14} />
              <h3 className="mt-5 mb-0 text-2xl font-bold tracking-title">{s.title}</h3>
              <p className="mt-2 mb-0 text-[17px] leading-normal text-ink-2">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="funciones" className="bg-fog px-6 py-24">
        <div className="mx-auto max-w-[1100px]">
          <h2 className="mt-0 mb-10 text-center text-[clamp(40px,5vw,64px)] leading-[1.02] font-bold tracking-display">
            Todo lo que tu semana necesita.
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="flex min-h-[380px] flex-col justify-between gap-6 rounded-[32px] bg-black p-10 text-fog">
              <div>
                <p className="m-0 text-[17px] font-semibold text-mm-green">Presupuesto</p>
                <h3 className="mt-2 mb-0 text-4xl leading-[1.05] font-bold tracking-[-0.04em]">Nunca por encima de tu límite.</h3>
              </div>
              <div className="flex h-[120px] items-end gap-2.5" aria-hidden="true">
                {SPEND.map((v, i) => (
                  <div key={i} className="flex-1 rounded-lg" style={{ height: `${v}%`, background: i === 3 ? '#30D158' : '#2C2C2E' }} />
                ))}
              </div>
            </div>
            <div className="flex min-h-[380px] flex-col gap-6 rounded-[32px] bg-white p-10">
              <div>
                <p className="m-0 text-[17px] font-semibold text-mm-tangerine-ink">Recetas</p>
                <h3 className="mt-2 mb-0 text-4xl leading-[1.05] font-bold tracking-[-0.04em]">Hechas para tu cocina.</h3>
                <p className="mt-2.5 mb-0 text-[17px] leading-normal text-ink-2">¿Solo microondas y olla arrocera? El menú se adapta.</p>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <Plate recipeId="sancocho" label="Sancocho" radius={20} palette={{ bg: '#F5F5F7' }} />
                <Plate recipeId="ensalada-garbanzos" label="Ensalada de garbanzos" radius={20} palette={{ bg: '#F5F5F7' }} />
                <Plate recipeId="lentejas-arroz-maduro" label="Lentejas con arroz" radius={20} palette={{ bg: '#F5F5F7' }} />
              </div>
            </div>
            <div
              className="flex min-h-[300px] flex-col justify-between gap-4 rounded-[32px] p-10"
              style={{ background: 'linear-gradient(140deg, #FF9F0A 0%, #FF375F 100%)' }}
            >
              <p className="m-0 text-[17px] font-semibold text-[#2A0A12]">Ahorro</p>
              <div>
                <div className="text-[clamp(64px,8vw,96px)] leading-[0.9] font-extrabold tracking-[-0.06em] text-[#1A0408]">$66.06</div>
                <p className="mt-2.5 mb-0 text-[17px] leading-[1.45] text-[#2A0A12]">
                  bajo el presupuesto en un plan real de 7 días para 3 personas, comprando cada producto donde está más barato.
                </p>
              </div>
            </div>
            <div className="min-h-[300px] rounded-[32px] bg-white p-10">
              <p className="m-0 text-[17px] font-semibold text-mm-blue">Comparador</p>
              <h3 className="mt-2 mb-5 text-[32px] leading-[1.05] font-bold tracking-[-0.04em]">La misma compra, tienda por tienda.</h3>
              <div className="flex flex-col gap-3">
                {COMPARE.map((c) => (
                  <div key={c.store} className="flex items-center gap-3 text-[15px]">
                    <span className="w-[100px] flex-none">{c.store}</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-fill">
                      <div className="h-full rounded-full" style={{ width: c.w, background: c.best ? '#30D158' : '#C7C7CC' }} />
                    </div>
                    <span className="w-16 text-right font-semibold whitespace-nowrap">{c.total}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="super" className="mx-auto max-w-[1100px] px-6 py-[88px] text-center">
        <p className="m-0 text-[17px] text-ink-2">Precios consultados a diario en</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-16 gap-y-6">
          {STORES.map((s) => (
            <img key={s.id} src={s.logo} alt={s.name} style={{ height: s.h }} className="w-auto object-contain" />
          ))}
        </div>
        <p className="mt-6 mb-0 text-[13px] text-ink-3">Precios referenciales tomados de las tiendas en línea.</p>
        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-12 gap-y-5">
          <span className="rounded-full bg-fill px-3 py-1 text-[13px] font-semibold text-ink-2">Próximamente</span>
          {SOON.map((s) => (
            <img key={s.id} src={s.logo} alt={`${s.name} (próximamente)`} style={{ height: s.h }} className="w-auto object-contain opacity-60 grayscale-[35%]" />
          ))}
        </div>
      </section>

      <section className="bg-black px-6 py-28 text-center text-fog">
        <h2 className="mx-auto my-0 max-w-[820px] text-[clamp(44px,6vw,80px)] leading-none font-bold tracking-[-0.05em]">
          <span className="text-gradient-green">Tu próxima semana</span> ya tiene plan.
        </h2>
        <ButtonLink to="/acceso?modo=registro" size="lg" className="mt-9 h-14">Comenzar gratis</ButtonLink>
        <p className="mt-4 mb-0 text-sm text-ink-3">Sin tarjeta. Tu primer plan en menos de un minuto.</p>
      </section>

      <footer className="bg-fog">
        <div className="mx-auto flex max-w-[1100px] flex-wrap justify-between gap-x-6 gap-y-3 p-6 text-xs text-ink-2">
          <span>Copyright © 2026 MealMate. Ciudad de Panamá. Proyecto académico UTP.</span>
          <span className="flex gap-5">
            <a href="#como" className="text-[#424245] no-underline">Privacidad</a>
            <a href="#como" className="text-[#424245] no-underline">Términos</a>
            <a href="#como" className="text-[#424245] no-underline">Ayuda</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
