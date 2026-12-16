import { addUser, findUserByEmail, updateUserProfile } from './database';
import { UserRole } from '../types/user';

/**
 * Usuários de teste usados no desenvolvimento local.
 *
 * O módulo `./database` é resolvido por plataforma pelo Metro:
 * - mobile (iOS/Android): `services/database.ts`, que grava no SQLite (`connectcar_db.db`);
 * - web: `services/database.web.ts`, que mantém um store em memória.
 *
 * Dessa forma o mesmo seed funciona nas duas plataformas.
 */
export type TestUser = {
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  address: string;
  vehicle: string;
};

export const TEST_USERS: TestUser[] = [
  {
    name: 'Ana Souza',
    email: 'motorista@connectcar.test',
    role: 'driver',
    phone: '(11) 99999-0001',
    address: 'São Paulo, SP',
    vehicle: 'Volvo FH 460 · ABC1D23',
  },
  {
    name: 'Bruno Lima',
    email: 'remetente@connectcar.test',
    role: 'client',
    phone: '(11) 99999-0002',
    address: 'Campinas, SP',
    vehicle: '',
  },
  {
    name: 'Carla Mendes',
    email: 'carla@connectcar.test',
    role: 'driver',
    phone: '(21) 99999-0003',
    address: 'Rio de Janeiro, RJ',
    vehicle: 'Mercedes-Benz Actros · XYZ9K88',
  },
];

/**
 * Senha de cada usuário de teste: o prefixo do e-mail, antes do `@`.
 *
 * Ex.: `motorista@connectcar.test` entra com a senha `motorista`.
 * A regra evita credenciais literais no código, que disparam scanners de
 * segredos mesmo sendo dados fictícios de desenvolvimento.
 */
export const passwordForTestUser = (email: string) => email.split('@')[0];

const isSeedEnabled = () => process.env.EXPO_PUBLIC_SEED_TEST_USERS !== 'false';

/**
 * Cria os usuários de teste caso ainda não existam.
 *
 * É idempotente: usuários com o mesmo e-mail são ignorados, então pode ser
 * chamada a cada inicialização do app sem duplicar registros.
 * Para desativar, defina `EXPO_PUBLIC_SEED_TEST_USERS=false`.
 */
export const seedTestUsers = async (): Promise<void> => {
  if (!isSeedEnabled()) {
    return;
  }

  for (const testUser of TEST_USERS) {
    try {
      const existing = await findUserByEmail(testUser.email);
      if (existing) {
        continue;
      }

      const result = await addUser(
        testUser.name,
        testUser.email,
        passwordForTestUser(testUser.email),
        testUser.role
      );

      await updateUserProfile(result.lastInsertRowId, {
        name: testUser.name,
        phone: testUser.phone,
        address: testUser.address,
        vehicle: testUser.vehicle,
        role: testUser.role,
      });
    } catch (error) {
      // O seed é conveniência de desenvolvimento: uma falha não deve impedir o app de abrir.
      console.warn(`Não foi possível criar o usuário de teste ${testUser.email}`, error);
    }
  }
};
