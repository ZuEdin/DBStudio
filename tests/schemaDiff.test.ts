import { describe, it, expect } from 'vitest';
import { computeSchemaDiff } from '../features/schema-diff/schemaDiffService';
import { generateSqliteTableRebuild } from '../features/schema-diff/sqliteRebuildEngine';
import { DbType, Table } from '../types/index';

const makeBaseTable = (): Table => ({
  id: 'tbl_customers',
  name: 'Customers',
  fields: [
    { id: 'f_id', name: 'id', type: 'INTEGER', isPrimaryKey: true, isAutoIncrement: true, allowNull: false },
    { id: 'f_name', name: 'name', type: 'VARCHAR', length: 100, allowNull: false },
    { id: 'f_notes', name: 'notes', type: 'TEXT', allowNull: true }
  ]
});

describe('Schema Diff Service (features/schema-diff/schemaDiffService.ts)', () => {
  it('detects newly added tables and generates CREATE TABLE / DROP TABLE scripts', () => {
    const current = [makeBaseTable()];
    const result = computeSchemaDiff(current, [], DbType.PostgreSQL);

    expect(result.changes).toHaveLength(1);
    expect(result.changes[0].type).toBe('table_add');
    expect(result.changes[0].riskLevel).toBe('safe');
    expect(result.preFlight.overallRisk).toBe('safe');
    expect(result.preFlight.riskScore).toBe(0);
    expect(result.migrations.sqlUp).toContain('CREATE TABLE');
    expect(result.migrations.sqlUp).toContain('"Customers"');
    expect(result.migrations.sqlDown).toContain('DROP TABLE IF EXISTS "Customers"');
  });

  it('flags NOT NULL column additions without default as warning risk', () => {
    const prev = [makeBaseTable()];
    const next: Table[] = [
      {
        ...makeBaseTable(),
        fields: [
          ...makeBaseTable().fields,
          { id: 'f_email', name: 'email', type: 'VARCHAR', length: 255, allowNull: false }
        ]
      }
    ];

    const result = computeSchemaDiff(next, prev, DbType.PostgreSQL);
    expect(result.changes).toHaveLength(1);
    expect(result.changes[0].type).toBe('column_add');
    expect(result.changes[0].riskLevel).toBe('warning');
    expect(result.preFlight.overallRisk).toBe('warning');
    expect(result.preFlight.warningCount).toBe(1);
    expect(result.migrations.sqlUp).toContain('ADD COLUMN "email"');
    expect(result.migrations.sqlUp).toContain('NOT NULL');
  });

  it('generates dialect-specific ALTER statements for PostgreSQL and MySQL type changes', () => {
    const prev = [makeBaseTable()];
    const next: Table[] = [
      {
        ...makeBaseTable(),
        fields: makeBaseTable().fields.map((f) =>
          f.id === 'f_name' ? { ...f, length: 255, allowNull: true } : f
        )
      }
    ];

    const pg = computeSchemaDiff(next, prev, DbType.PostgreSQL);
    expect(pg.migrations.sqlUp).toContain('ALTER COLUMN "name" TYPE');
    expect(pg.migrations.sqlUp).toContain('DROP NOT NULL');
    expect(pg.migrations.sqliteRebuildApplied).toBe(false);

    const mysql = computeSchemaDiff(next, prev, DbType.MySQL);
    expect(mysql.migrations.sqlUp).toContain('MODIFY COLUMN `name`');
    expect(mysql.migrations.sqlUp).toContain('NULL');
  });

  it('applies SQLite 3-step table rebuild when dropping a column or altering column type', () => {
    const prev = [makeBaseTable()];
    const next: Table[] = [
      {
        ...makeBaseTable(),
        fields: makeBaseTable().fields.filter((f) => f.id !== 'f_notes')
      }
    ];

    const result = computeSchemaDiff(next, prev, DbType.SQLite);
    expect(result.migrations.sqliteRebuildApplied).toBe(true);
    expect(result.changes.some((c) => c.type === 'column_drop' && c.riskLevel === 'critical')).toBe(true);
    expect(result.preFlight.overallRisk).toBe('critical');
    expect(result.migrations.sqlUp).toContain('PRAGMA foreign_keys=OFF;');
    expect(result.migrations.sqlUp).toContain('BEGIN TRANSACTION;');
    expect(result.migrations.sqlUp).toContain('CREATE TABLE "_temp_Customers"');
    expect(result.migrations.sqlUp).toContain('INSERT INTO "_temp_Customers" ("id", "name") SELECT "id", "name" FROM "Customers";');
    expect(result.migrations.sqlUp).toContain('ALTER TABLE "_temp_Customers" RENAME TO "Customers";');
    expect(result.migrations.sqlUp).toContain('PRAGMA foreign_keys=ON;');
  });

  it('detects dropped tables with critical risk and generates rollback CREATE TABLE', () => {
    const prev = [makeBaseTable()];
    const result = computeSchemaDiff([], prev, DbType.MySQL);

    expect(result.changes).toHaveLength(1);
    expect(result.changes[0].type).toBe('table_drop');
    expect(result.changes[0].riskLevel).toBe('critical');
    expect(result.preFlight.criticalCount).toBe(1);
    expect(result.migrations.sqlUp).toContain('DROP TABLE IF EXISTS `Customers`;');
    expect(result.migrations.sqlDown).toContain('CREATE TABLE `Customers`');
  });

  it('generates Flyway, Liquibase XML/YAML/SQL, and ORM migration bundles', () => {
    const result = computeSchemaDiff([makeBaseTable()], [], DbType.PostgreSQL);

    expect(result.migrations.flywayUpFilename).toMatch(/^V\d+__.*\.sql$/);
    expect(result.migrations.liquibaseXml).toContain('<databaseChangeLog');
    expect(result.migrations.liquibaseYaml).toContain('databaseChangeLog:');
    expect(result.migrations.liquibaseSql).toContain('--liquibase formatted sql');
    expect(result.migrations.prismaMigrationSql).toBeTruthy();
    expect(result.migrations.efCoreUpCSharp).toBeTruthy();
    expect(result.migrations.drizzleTsUp).toBeTruthy();
    expect(result.migrations.knexJsUp).toBeTruthy();
  });

  it('direct SQLite rebuild helper preserves only shared columns between snapshots', () => {
    const prev = makeBaseTable();
    const curr: Table = {
      ...prev,
      fields: [
        prev.fields[0],
        { id: 'f_new', name: 'company_name', type: 'VARCHAR', length: 120, allowNull: false }
      ]
    };

    const rebuild = generateSqliteTableRebuild(curr, prev, []);
    expect(rebuild.up).toContain('INSERT INTO "_temp_Customers" ("id") SELECT "id" FROM "Customers";');
    expect(rebuild.down).toContain('CREATE TABLE "_temp_Customers"');
  });
});
