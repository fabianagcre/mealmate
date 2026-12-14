import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { signIn, signOut } from '../lib/session';
import { renderRoute } from '../test/render';

describe('pantallas', () => {
  beforeEach(() => signIn({ name: 'María Castillo', email: 'maria@correo.com', provider: 'email' }));

  it('la landing muestra la propuesta de valor', async () => {
    renderRoute('/');
    expect(await screen.findByRole('heading', { level: 1, name: /come mejor/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /crear mi plan gratis|empezar|comenzar gratis/i }).length).toBeGreaterThan(0);
  });

  it('el acceso valida el correo y la contraseña e inicia sesión', async () => {
    signOut();
    const user = userEvent.setup();
    renderRoute('/acceso');
    expect(screen.queryByRole('button', { name: /apple/i })).not.toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Iniciar sesión' }));
    expect(screen.getByRole('alert')).toHaveTextContent('correo válido');
    await user.type(screen.getByLabelText('Correo electrónico'), 'maria.castillo@correo.com');
    await user.type(screen.getByLabelText('Contraseña'), 'corta');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(screen.getByRole('alert')).toHaveTextContent('8 caracteres');
    await user.type(screen.getByLabelText('Contraseña'), 'larga123');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(await screen.findByText(/Maria/)).toBeInTheDocument();
  });

  it('sin sesión, la app manda a iniciar sesión', async () => {
    signOut();
    renderRoute('/app/lista');
    expect(await screen.findByRole('heading', { name: 'Inicia sesión' })).toBeInTheDocument();
  });

  it('el dashboard muestra lo que queda del presupuesto', async () => {
    renderRoute('/app');
    expect(await screen.findByText('Te sobran')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /María/ })).toBeInTheDocument();
  });

  it('nuevo plan recalcula el costo por persona por día', async () => {
    const user = userEvent.setup();
    renderRoute('/app/nuevo-plan');
    expect(await screen.findByText('$7.14')).toBeInTheDocument(); // $150 / (7 días × 3 personas)
    await user.click(screen.getByRole('button', { name: 'Más personas' }));
    expect(screen.getByText('$5.35')).toBeInTheDocument(); // $150 / 28
  });

  it('nuevo plan acepta un presupuesto escrito a mano', async () => {
    const user = userEvent.setup();
    renderRoute('/app/nuevo-plan');
    const input = await screen.findByLabelText('Presupuesto total');
    await user.clear(input);
    await user.type(input, '84');
    expect(screen.getByText('$4.00')).toBeInTheDocument(); // $84 / (7 días × 3 personas)
    await user.clear(input);
    await user.type(input, '8');
    expect(screen.getByText('El presupuesto mínimo es $10.00.')).toBeInTheDocument(); // BR-02
  });

  it('nuevo plan avisa cuando el presupuesto es ajustado (BR-03)', async () => {
    const user = userEvent.setup();
    renderRoute('/app/nuevo-plan');
    await user.click(await screen.findByRole('button', { name: '$50' }));
    expect(screen.getByText(/Ajustado: priorizaremos granos/)).toHaveAttribute('role', 'status');
  });

  it('el menú cambia de receta al elegir otra comida', async () => {
    const user = userEvent.setup();
    renderRoute('/app/menu');
    expect(await screen.findByRole('heading', { level: 2, name: 'Arroz con pollo' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Cena.*Tortilla de vegetales/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'Tortilla de vegetales' })).toBeInTheDocument();
    expect(screen.getByText(/estimada/)).toBeInTheDocument(); // BR-15
  });

  it('la lista de compras marca productos como comprados', async () => {
    const user = userEvent.setup();
    renderRoute('/app/lista');
    const item = await screen.findByRole('checkbox', { name: /Falda de res/ });
    expect(item).toHaveAttribute('aria-checked', 'false');
    await user.click(item);
    await waitFor(() => expect(screen.getByRole('checkbox', { name: /Falda de res/ })).toHaveAttribute('aria-checked', 'true'));
  });

  it('el comparador muestra la combinación recomendada y la tabla de precios', async () => {
    renderRoute('/app/comparador');
    expect(await screen.findByText('Comprando cada cosa donde está más barata')).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getAllByText('(más barato)').length).toBe(30);
  });
});
