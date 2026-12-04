// Botão "Preencher dados de teste" do cadastro (pedido do João em 27/11/2026). Dados fictícios,
// para homologar sem criar conta à mão. Nunca aparece em produção.

/**
 * Liberado onde a configuração do servidor traz TEST_TOOLS=true (homologação) e no
 * desenvolvimento local. Mesma chave do sistema (frontend/src/lib/test-tools.ts); antes isto
 * dependia do Preview da Vercel, que saiu do projeto (tarefa F2-T4).
 */
export function testFillEnabled(env: { TEST_TOOLS?: string; NODE_ENV?: string }) {
  return env.TEST_TOOLS === 'true' || env.NODE_ENV === 'development';
}

const randomInt = (max: number) => crypto.getRandomValues(new Uint32Array(1))[0] % max;
const pick = <T,>(items: readonly T[]) => items[randomInt(items.length)];
const digits = (count: number) => Array.from({ length: count }, () => randomInt(10)).join('');

/** CNPJ fictício (matriz 0001) com dígitos verificadores válidos. O cadastro só aceita CNPJ (01/12/2026). */
function randomCnpj() {
  let base: number[];
  do base = [...Array.from({ length: 8 }, () => randomInt(10)), 0, 0, 0, 1]; while (base.slice(0, 8).every(d => d === base[0]));
  for (const len of [12, 13]) {
    let sum = 0; for (let i = 0; i < len; i++) sum += base[i] * (2 + ((len - 1 - i) % 8));
    const rest = sum % 11; base.push(rest < 2 ? 0 : 11 - rest);
  }
  return base.join('');
}

const kinds = ['Restaurante', 'Bistrô', 'Cantina', 'Lanchonete', 'Pizzaria', 'Café'] as const;
const names = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabi', 'Hugo'] as const;
const surnames = ['Souza', 'Lima', 'Rocha', 'Alves', 'Costa', 'Pereira'] as const;

export function randomSignupData() {
  const id = `${Date.now().toString(36)}${digits(4)}`;
  return {
    restaurantName: `${pick(kinds)} Teste ${id.slice(-4)}`,
    ownerName: `${pick(names)} ${pick(surnames)}`,
    email: `teste-${id}@example.com`,
    phone: `(11) 9${digits(4)}-${digits(4)}`,
    cpfCnpj: randomCnpj(),
    address: { cep: '01310100', street: 'Avenida Paulista', number: String(100 + randomInt(1900)), complement: '', district: 'Bela Vista', city: 'São Paulo', state: 'SP' },
    password: `Teste-${digits(8)}`,
  };
}
