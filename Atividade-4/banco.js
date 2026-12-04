import { openDatabaseAsync } from 'expo-sqlite';

let aberturaDoBanco;

export function obterBanco() {
  aberturaDoBanco ??= abrirEPrepararBanco().catch((erro) => {
    aberturaDoBanco = undefined;
    throw erro;
  });
  return aberturaDoBanco;
}

async function abrirEPrepararBanco() {
  const banco = await openDatabaseAsync('atividade04-tarefas.db');
  try {
    await banco.execAsync(`
      CREATE TABLE IF NOT EXISTS tarefas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL
      );
    `);
    return banco;
  } catch (erro) {
    await banco.closeAsync().catch(() => {});
    throw erro;
  }
}

export function listarTarefas(banco) {
  return banco.getAllAsync('SELECT id, titulo FROM tarefas ORDER BY id DESC');
}

export async function inserirTarefa(banco, titulo) {
  const { lastInsertRowId } = await banco.runAsync(
    'INSERT INTO tarefas (titulo) VALUES (?)',
    titulo,
  );
  return { id: lastInsertRowId, titulo };
}

export function excluirTarefa(banco, id) {
  return banco.runAsync('DELETE FROM tarefas WHERE id = ?', id);
}

export function excluirTodasAsTarefas(banco) {
  return banco.runAsync('DELETE FROM tarefas');
}
