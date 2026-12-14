import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { CountUp } from '../components/CountUp';
import { IconTile } from '../components/Icon';
import type { IconName } from '../components/icons';
import { Logo } from '../components/Logo';
import { Plate } from '../components/Plate';
import { Reveal } from '../components/Reveal';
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
  { store: 'Riba Smith', total: '$100.01', w: '83%' },
  { store: 'Super 99', total: '$101.35', w: '84%' },
];
const STORES = [
  { id: 'super-99', name: 'Super 99', logo: '/stores/super-99.png', h: 56 },
  { id: 'riba-smith', name: 'Riba Smith', logo: '/stores/riba-smith.png', h: 44 },
];
const DISHES = [
  { id: 'sancocho', label: 'Sancocho' },
  { id: 'ensalada-garbanzos', label: 'Ensalada de garbanzos' },
  { id: 'lentejas-arroz-maduro', label: 'Lentejas con arroz' },
];

/** Retraso de una animación, en milisegundos. */
const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

export default function Landing() {
  return (
    <div className="overflow-x-hidden bg-white text-ink">
      <header className="glass sticky top-0 z-20 border-b border-line bg-white/75">
        <div className="mx-auto flex min-h-14 max-w-[1100px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6">
          <Logo size={28} />
          <nav aria-label="Secciones" className="hidden gap-7 text-[13px] sm:flex">
            <a href="#como" className="text-ink-2 no-underline transition-colors hover:text-ink">Cómo funciona</a>
            <a href="#funciones" className="text-ink-2 no-underline transition-colors hover:text-ink">Funciones</a>
            <a href="#super" className="text-ink-2 no-underline transition-colors hover:text-ink">Supermercados</a>
            <Link to="/acceso" className="text-ink-2 no-underline transition-colors hover:text-ink">Iniciar sesión</Link>
          </nav>
          <ButtonLink to="/acceso?modo=registro" size="sm">Empezar</ButtonLink>
        </div>
      </header>

      <section className="relative isolate">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="blob absolute -top-24 left-[8%] size-[420px] rounded-full bg-[#30D158]/25 blur-[80px]" />
          <div className="blob absolute top-10 right-[6%] size-[380px] rounded-full bg-[#40C8E0]/25 blur-[80px]" style={d(-6000)} />
          <div className="blob absolute top-[420px] left-[38%] size-[360px] rounded-full bg-[#FF9F0A]/20 blur-[90px]" style={d(-11000)} />
        </div>

        <div className="mx-auto max-w-[1100px] px-6 pt-20 text-center sm:pt-[88px]">
          <p className="rise m-0 text-[19px] font-semibold text-mm-tangerine-ink">Precios reales de supermercados en Panamá</p>
          <h1 className="rise mt-3.5 mb-0 text-[clamp(52px,8vw,104px)] leading-[0.98] font-bold tracking-[-0.05em]" style={d(80)}>
            Come mejor.
            <br />
            <span className="text-gradient-hero shine">Gasta menos.</span>
          </h1>
          <p className="rise mx-auto mt-6 mb-0 max-w-[660px] text-[19px] leading-[1.45] text-ink-2 sm:text-[21px]" style={d(160)}>
            Dinos tu presupuesto, los días y lo que tienes en la cocina. MealMate arma el menú, las recetas y la compra más barata
            entre Super 99 y Riba Smith.
          </p>
          <div className="rise mt-8 flex flex-wrap items-center justify-center gap-5" style={d(240)}>
            <ButtonLink to="/acceso?modo=registro" size="lg">Crear mi plan gratis</ButtonLink>
            <a href="#como" className="text-[17px] text-mm-link no-underline hover:underline">Ver cómo funciona ›</a>
          </div>

          <div className="rise relative mx-auto mt-[72px] max-w-[1000px]" style={d(360)}>
            <div className="relative rounded-t-[28px] border border-b-0 border-line bg-white/80 p-5 text-left shadow-[0_30px_80px_rgba(26,127,55,0.14)] backdrop-blur-xl">
              <div className="mb-[18px] flex gap-2" aria-hidden="true">
                <span className="size-3 rounded-full bg-[#FF5F57]" />
                <span className="size-3 rounded-full bg-[#FEBC2E]" />
                <span className="size-3 rounded-full bg-[#28C840]" />
              </div>
              <div className="flex flex-wrap gap-4">
                <div className="flex min-w-0 flex-[1_1_240px] items-center gap-4 rounded-[20px] bg-fog p-5">
                  <Rings size={104} stroke={16} values={[0.88, 0.74, 0.6]} label="Anillos del plan" />
                  <div>
                    <div className="text-[13px] text-ink-2">Plan de 7 días</div>
                    <CountUp cents={8394} className="block text-[34px] font-bold tracking-[-0.04em]" />
                    <div className="text-[13px] font-semibold text-mm-green-ink">de $150 disponibles</div>
                  </div>
                </div>
                <div className="grid min-w-0 flex-[2_1_420px] grid-cols-3 gap-3">
                  {PREVIEW.map((p, i) => (
                    <div key={p.id} className="float rounded-[20px] bg-fog p-2.5" style={d(i * -1600)}>
                      <Plate recipeId={p.id} label={p.dish} radius={14} palette={{ bg: '#FFFFFF' }} />
                      <div className="mt-2 text-xs text-ink-2">{p.meal}</div>
                      <div className="text-sm font-semibold">{p.dish}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Reveal as="section" id="como" className="relative z-10 border-t border-line bg-white">
        <div className="mx-auto max-w-[1100px] px-6 pt-28 pb-12 text-center">
          <h2 className="rise m-0 text-[clamp(40px,5vw,64px)] leading-[1.02] font-bold tracking-display">Así de simple.</h2>
          <p className="rise mx-auto mt-3.5 mb-0 max-w-[620px] text-[21px] leading-[1.45] text-ink-2" style={d(100)}>
            Tres pasos y una semana resuelta: comida, recetas y compra.
          </p>
          <div className="mt-14 grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-10 text-left">
            {STEPS.map((s, i) => (
              <div key={s.title} className="rise" style={d(200 + i * 140)}>
                <span className="pop wiggle-hover inline-block" style={d(380 + i * 140)}>
                  <IconTile name={s.icon} bg={s.bg} size={56} radius={14} />
                </span>
                <h3 className="mt-5 mb-0 text-2xl font-bold tracking-title">{s.title}</h3>
                <p className="mt-2 mb-0 text-[17px] leading-normal text-ink-2">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <section id="funciones" className="bg-fog px-6 py-24">
        <div className="mx-auto max-w-[1100px]">
          <Reveal>
            <h2 className="rise mt-0 mb-10 text-center text-[clamp(40px,5vw,64px)] leading-[1.02] font-bold tracking-display">
              Todo lo que tu semana necesita.
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Reveal className="rise lift flex min-h-[380px] flex-col justify-between gap-6 rounded-[32px] bg-mint p-10 shadow-[inset_0_0_0_1px_#C3E6CF]">
              <div>
                <p className="m-0 text-[17px] font-semibold text-mm-green-ink">Presupuesto</p>
                <h3 className="mt-2 mb-0 text-4xl leading-[1.05] font-bold tracking-[-0.04em]">Nunca por encima de tu límite.</h3>
              </div>
              <div className="flex h-[120px] items-end gap-2.5" aria-hidden="true">
                {SPEND.map((v, i) => (
                  <div
                    key={i}
                    className="grow-y flex-1 rounded-lg"
                    style={{ height: `${v}%`, background: i === 3 ? '#30D158' : '#C3E6CF', ...d(300 + i * 80) }}
                  />
                ))}
              </div>
            </Reveal>
            <Reveal className="rise lift flex min-h-[380px] flex-col gap-6 rounded-[32px] bg-white p-10">
              <div>
                <p className="m-0 text-[17px] font-semibold text-mm-tangerine-ink">Recetas</p>
                <h3 className="mt-2 mb-0 text-4xl leading-[1.05] font-bold tracking-[-0.04em]">Hechas para tu cocina.</h3>
                <p className="mt-2.5 mb-0 text-[17px] leading-normal text-ink-2">¿Solo microondas y olla arrocera? El menú se adapta.</p>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {DISHES.map((dish, i) => (
                  <div key={dish.id} className="pop" style={d(300 + i * 150)}>
                    <Plate
                      recipeId={dish.id}
                      label={dish.label}
                      radius={20}
                      palette={{ bg: '#F5F5F7' }}
                      className="transition-transform duration-500 hover:rotate-12"
                    />
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal
              className="rise lift flex min-h-[300px] flex-col justify-between gap-4 rounded-[32px] p-10"
              style={{ background: 'linear-gradient(140deg, #FF9F0A 0%, #FF375F 100%)' }}
            >
              <p className="m-0 text-[17px] font-semibold text-[#2A0A12]">Ahorro</p>
              <div>
                <CountUp
                  cents={6606}
                  duration={1800}
                  className="block text-[clamp(64px,8vw,96px)] leading-[0.9] font-extrabold tracking-[-0.06em] text-[#1A0408]"
                />
                <p className="mt-2.5 mb-0 text-[17px] leading-[1.45] text-[#2A0A12]">
                  bajo el presupuesto en un plan real de 7 días para 3 personas, comprando cada producto donde está más barato.
                </p>
              </div>
            </Reveal>
            <Reveal className="rise lift min-h-[300px] rounded-[32px] bg-white p-10">
              <p className="m-0 text-[17px] font-semibold text-mm-blue">Comparador</p>
              <h3 className="mt-2 mb-5 text-[32px] leading-[1.05] font-bold tracking-[-0.04em]">La misma compra, tienda por tienda.</h3>
              <div className="flex flex-col gap-3">
                {COMPARE.map((c, i) => (
                  <div key={c.store} className="flex items-center gap-3 text-[15px]">
                    <span className={`w-[100px] flex-none ${c.best ? 'font-semibold' : ''}`}>{c.store}</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-fill">
                      <div
                        className="grow-x h-full rounded-full"
                        style={{ width: c.w, background: c.best ? '#30D158' : '#C7C7CC', ...d(400 + i * 150) }}
                      />
                    </div>
                    <span className="w-16 text-right font-semibold whitespace-nowrap">{c.total}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <Reveal as="section" id="super" className="mx-auto max-w-[1100px] px-6 py-[88px] text-center">
        <p className="rise m-0 text-[17px] text-ink-2">Precios consultados en</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-16 gap-y-6">
          {STORES.map((s, i) => (
            <img
              key={s.id}
              src={s.logo}
              alt={s.name}
              style={{ height: s.h, ...d(150 + i * 150) }}
              className="pop w-auto object-contain transition-transform duration-300 hover:scale-110"
            />
          ))}
        </div>
        <p className="rise mt-6 mb-0 text-[13px] text-ink-3" style={d(450)}>
          Precios referenciales tomados de sus tiendas en línea.
        </p>
      </Reveal>

      <Reveal as="section" className="relative isolate overflow-hidden bg-mint px-6 py-28 text-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="blob absolute -bottom-32 -left-20 size-[360px] rounded-full bg-[#30D158]/25 blur-[80px]" />
          <div className="blob absolute -top-24 right-0 size-[320px] rounded-full bg-[#40C8E0]/25 blur-[80px]" style={d(-8000)} />
        </div>
        <h2 className="rise mx-auto my-0 max-w-[820px] text-[clamp(44px,6vw,80px)] leading-none font-bold tracking-[-0.05em]">
          <span className="text-gradient-hero shine">Tu próxima semana</span> ya tiene plan.
        </h2>
        <div className="rise" style={d(150)}>
          <ButtonLink to="/acceso?modo=registro" size="lg" className="mt-9 h-14">Comenzar gratis</ButtonLink>
        </div>
        <p className="rise mt-4 mb-0 text-sm text-ink-2" style={d(250)}>
          Sin tarjeta. Tu primer plan en menos de un minuto.
        </p>
      </Reveal>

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
