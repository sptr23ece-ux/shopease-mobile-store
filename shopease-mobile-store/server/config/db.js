const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const schema = require('./schema');

const databaseFile = process.env.DATABASE_FILE || './data/mobile-store.sqlite';
const resolvedDatabaseFile = path.resolve(process.cwd(), databaseFile);

fs.mkdirSync(path.dirname(resolvedDatabaseFile), { recursive: true });

const database = new sqlite3.Database(resolvedDatabaseFile);

database.serialize(() => {
  database.run('PRAGMA foreign_keys = ON');
});

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    database.run(sql, params, function databaseRunCallback(error) {
      if (error) {
        reject(error);
        return;
      }
      resolve(this);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    database.get(sql, params, (error, row) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    database.all(sql, params, (error, rows) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(rows);
    });
  });
}

async function exec(sql) {
  return run(sql);
}

async function initializeDatabase() {
  for (const statement of schema) {
    await exec(statement);
  }
}

module.exports = {
  database,
  run,
  get,
  all,
  initializeDatabase
};