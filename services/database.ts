import * as SQLite from 'expo-sqlite';
import { Order, OrderPayload } from '../types/order'; // Supondo que você tenha esses tipos
import { User, UserRole } from '../types/user'; // Supondo que você tenha esses tipos
import { CreateFeedbackInput, Feedback } from '../types/feedback';
import { ChatMessage, CreateChatMessageInput } from '../types/chat';

// Abre o banco de dados de forma síncrona. 
// O objeto 'db' fica disponível para todas as funções neste arquivo.
const db = SQLite.openDatabaseSync('connectcar_db.db');

// --- FUNÇÃO DE INICIALIZAÇÃO ---
// Cria as tabelas se elas não existirem.
export const initDatabase = async () => {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'driver',
      phone TEXT DEFAULT '',
      address TEXT DEFAULT '',
      vehicle TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL,
      "scheduled_for" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS feedbacks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL UNIQUE,
      user_id INTEGER,
      rating INTEGER NOT NULL,
      tags TEXT NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_role TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
  const alterStatements = [
    "ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'driver'",
    "ALTER TABLE users ADD COLUMN phone TEXT DEFAULT ''",
    "ALTER TABLE users ADD COLUMN address TEXT DEFAULT ''",
    "ALTER TABLE users ADD COLUMN vehicle TEXT DEFAULT ''",
  ];
  for (const sql of alterStatements) {
    try {
      await db.execAsync(sql);
    } catch {
      // Coluna já existe no banco local
    }
  }
  console.log("Banco de dados inicializado com sucesso!");
};

// --- FUNÇÕES DE USUÁRIO (Mantidas como você fez) ---
export const addUser = async (
  name: string,
  email: string,
  password: string,
  role: UserRole = 'driver'
) => {
  return await db.runAsync(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [name, email, password, role]
  );
};

export const updateUserProfile = async (
  userId: number,
  data: { name: string; phone: string; address: string; vehicle?: string; role?: UserRole }
) => {
  return await db.runAsync(
    'UPDATE users SET name = ?, phone = ?, address = ?, vehicle = ?, role = ? WHERE id = ?',
    [data.name, data.phone, data.address, data.vehicle ?? '', data.role ?? 'driver', userId]
  );
};

export const resetPasswordByEmail = async (email: string, newPassword: string) => {
  return await db.runAsync('UPDATE users SET password = ? WHERE email = ?', [
    newPassword,
    email,
  ]);
};

export const updateUserName = async (userId: number, newName: string) => {
  return await db.runAsync('UPDATE users SET name = ? WHERE id = ?', [newName, userId]);
};

export const updateUserPassword = async (userId: number, newPassword: string) => {
  return await db.runAsync('UPDATE users SET password = ? WHERE id = ?', [newPassword, userId]);
};

export const findUserByEmail = async (email: string): Promise<User | null> => {
  const user = await db.getFirstAsync<User>(
    'SELECT * FROM users WHERE email = ?',
    [email]
  );
  return user ?? null;
};


// --- FUNÇÕES DE PEDIDOS (CORRIGIDAS E COMPLETAS) ---

/**
 * Adiciona um novo pedido ao banco de dados.
 * Converte o objeto de detalhes do pedido em uma string JSON para armazenar na coluna 'payload'.
 */
export const addOrder = async (orderId: string, payload: OrderPayload, scheduledFor: string) => {
  const payloadString = JSON.stringify(payload);
  const statusInicial = 'Pendente';

   return await db.runAsync(
    'INSERT INTO orders (id, payload, status, scheduled_for) VALUES (?, ?, ?, ?)',
    [orderId, payloadString, statusInicial, scheduledFor]
  );
};

/**
 * Busca todos os pedidos, opcionalmente filtrando por status.
 * Converte a string JSON do 'payload' de volta para um objeto ao ler os dados.
 */
export const getOrders = async (scheduledFor: string): Promise<Order[]> => {
  let query = 'SELECT * FROM orders WHERE scheduled_for = ?';
  const params = [scheduledFor];

  const results = await db.getAllAsync<any>(query, params);
  return results.map(item => ({
    ...item,
    payload: JSON.parse(item.payload),
  }));
};

/**
 * Busca um único pedido pelo seu ID.
 * Também converte o 'payload' de JSON para objeto.
 */
export const getOrderById = async (orderId: string): Promise<Order | null> => {
    const result = await db.getFirstAsync<any>(
        'SELECT * FROM orders WHERE id = ?',
        [orderId]
    );

    if (!result) {
        return null;
    }

    return {
        ...result,
        payload: JSON.parse(result.payload), // E aqui também!
    };
};

/**
 * Atualiza o status de um pedido existente.
 */
export const updateOrderStatus = async (orderId: string, status: Order['status']) => {
  return await db.runAsync('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
};

export const getActiveOrdersCount = async (): Promise<number> => {
  const query = `SELECT count(*) as count FROM orders WHERE status = 'Pendente' OR status = 'Em trânsito'`;
  
  // Usamos getFirstAsync porque esperamos apenas uma linha como resultado (a contagem)
  const result = await db.getFirstAsync<{ count: number }>(query);
  
  return result?.count ?? 0;
};

// --- FUNÇÕES DE FEEDBACK ---
export const createFeedback = async (input: CreateFeedbackInput): Promise<Feedback> => {
  const createdAt = new Date().toISOString();
  const tagsJson = JSON.stringify(input.tags);
  const comment = input.comment?.trim() ?? '';
  const userId = input.user_id ?? null;

  const result = await db.runAsync(
    'INSERT INTO feedbacks (order_id, user_id, rating, tags, comment, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [input.order_id, userId, input.rating, tagsJson, comment, createdAt]
  );

  return {
    id: result.lastInsertRowId,
    order_id: input.order_id,
    user_id: userId,
    rating: input.rating,
    tags: input.tags,
    comment,
    created_at: createdAt,
  };
};

export const getRatingSummary = async (): Promise<{ average: number; total: number }> => {
  const row = await db.getFirstAsync<{ average: number | null; total: number }>(
    'SELECT AVG(rating) as average, COUNT(*) as total FROM feedbacks'
  );
  return {
    average: row?.average ? Number(row.average) : 0,
    total: row?.total ?? 0,
  };
};

export const getFeedbackByOrderId = async (orderId: string): Promise<Feedback | null> => {
  const row = await db.getFirstAsync<{
    id: number;
    order_id: string;
    user_id: number | null;
    rating: number;
    tags: string;
    comment: string;
    created_at: string;
  }>('SELECT * FROM feedbacks WHERE order_id = ?', [orderId]);

  if (!row) {
    return null;
  }

  return {
    ...row,
    tags: JSON.parse(row.tags) as string[],
  };
};

export const getMessagesByOrderId = async (orderId: string): Promise<ChatMessage[]> => {
  return await db.getAllAsync<ChatMessage>(
    'SELECT * FROM messages WHERE order_id = ? ORDER BY datetime(created_at) ASC',
    [orderId]
  );
};

export const addMessage = async (input: CreateChatMessageInput): Promise<ChatMessage> => {
  const createdAt = new Date().toISOString();
  const result = await db.runAsync(
    'INSERT INTO messages (order_id, sender_name, sender_role, message, created_at) VALUES (?, ?, ?, ?, ?)',
    [input.order_id, input.sender_name, input.sender_role, input.message.trim(), createdAt]
  );
  return {
    id: result.lastInsertRowId,
    order_id: input.order_id,
    sender_name: input.sender_name,
    sender_role: input.sender_role,
    message: input.message.trim(),
    created_at: createdAt,
  };
};