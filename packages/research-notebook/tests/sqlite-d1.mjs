import {DatabaseSync} from 'node:sqlite';
import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';

// Execute the production SQL against SQLite. Only D1's transport/result envelope
// is adapted; no repository operation or validation result is simulated.
export function createTestDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  const directory = join(process.env.MATH_ATLAS_TEST_ROOT || process.cwd(), 'drizzle');
  for (const name of readdirSync(directory).filter(name => name.endsWith('.sql')).sort()) {
    sqlite.exec(readFileSync(join(directory, name), 'utf8'));
  }
  // Sentinel tables only in tests: notebook writes must never touch editorial state.
  sqlite.exec('CREATE TABLE projects (id TEXT PRIMARY KEY); CREATE TABLE revisions (id TEXT PRIMARY KEY); CREATE TABLE approved_editors (email TEXT PRIMARY KEY);');
  function statement(sql, bindings = []) {
    const native = sqlite.prepare(sql);
    const execute = () => {
      const result = native.run(...bindings);
      return {success:true, results:[], meta:{changes:Number(result.changes), last_row_id:Number(result.lastInsertRowid)}};
    };
    return {
      bind(...values) { return statement(sql, values); },
      async first(column) {
        const result = native.get(...bindings);
        return result === undefined ? null : column ? result[column] : result;
      },
      async all() { return {success:true, results:native.all(...bindings), meta:{changes:0}}; },
      async run() { return execute(); },
      execute,
    };
  }
  return {
    sqlite,
    prepare(sql) { return statement(sql); },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const results = statements.map(value => value.execute());
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
    close() { sqlite.close(); },
  };
}
