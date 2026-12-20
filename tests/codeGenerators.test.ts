import { describe, it, expect } from 'vitest';
import { generateDatabaseScripts } from '../utils/generators/databaseGenerator';
import { generateDotNet10Solution } from '../utils/generators/dotnet10Generator';
import { generateNodeJs } from '../utils/generators/nodeGenerator';
import { generatePhp } from '../utils/generators/phpGenerator';
import { BackendConfig, DbType, Relationship, Table } from '../types/index';

const sampleTables: Table[] = [
  {
    id: 't_projects',
    name: 'Projects',
    fields: [
      { id: 'p_id', name: 'Id', type: 'INTEGER', isPrimaryKey: true, isAutoIncrement: true, allowNull: false },
      { id: 'p_name', name: 'Title', type: 'VARCHAR', length: 120, allowNull: false },
      { id: 'p_active', name: 'IsActive', type: 'BOOLEAN', allowNull: false }
    ],
    data: [{ Id: 1, Title: 'Sanierung Rathaus', IsActive: true }]
  },
  {
    id: 't_tasks',
    name: 'Tasks',
    fields: [
      { id: 'k_id', name: 'Id', type: 'INTEGER', isPrimaryKey: true, isAutoIncrement: true, allowNull: false },
      { id: 'k_proj', name: 'ProjectId', type: 'INTEGER', allowNull: false },
      { id: 'k_desc', name: 'Description', type: 'TEXT', allowNull: true }
    ]
  }
];

const sampleRelationships: Relationship[] = [
  {
    id: 'rel_1',
    fromTableId: 't_tasks',
    fromFieldId: 'k_proj',
    toTableId: 't_projects',
    toFieldId: 'p_id',
    type: '1:n'
  }
];

const makeConfig = (dbType: DbType, overrides: Partial<BackendConfig> = {}): BackendConfig => ({
  projectName: 'BauStudioApi',
  dbType,
  language: 'nodejs' as any,
  frontendFramework: 'react' as any,
  useSwagger: true,
  dbConnection:
    dbType === DbType.SQLite
      ? 'Data Source=bau.db'
      : 'Server=localhost;Database=baudb;User=admin;Password=secret;',
  port: 4000,
  authConfig: {
    useUserLogin: true,
    useWindowsAuth: false,
    useAdGroups: false,
    devBypass: false,
    isMobileReady: false
  },
  ...overrides
});

describe('SQL DDL & Database Script Generator (utils/generators/databaseGenerator.ts)', () => {
  it('generates SQL DDL for PostgreSQL and injects Users table when auth is enabled', () => {
    const files = generateDatabaseScripts(sampleTables, sampleRelationships, makeConfig(DbType.PostgreSQL));
    const schemaFile = files.find((f) => f.name.endsWith('.sql'));
    expect(schemaFile).toBeDefined();
    expect(schemaFile!.content).toContain('CREATE TABLE');
    expect(schemaFile!.content).toContain('Projects');
    expect(schemaFile!.content).toContain('Tasks');
    expect(schemaFile!.content).toContain('Users');
  });

  it('generates SQLite-compatible schema and NoSQL JSON collections', () => {
    const sqliteFiles = generateDatabaseScripts(sampleTables, sampleRelationships, makeConfig(DbType.SQLite));
    const sqliteSql = sqliteFiles.find((f) => f.name.endsWith('.sql'))?.content || '';
    expect(sqliteSql).toContain('INTEGER PRIMARY KEY AUTOINCREMENT');

    const nosqlFiles = generateDatabaseScripts(sampleTables, sampleRelationships, makeConfig(DbType.NoSQL));
    const collections = nosqlFiles.find((f) => f.name === 'collections.json');
    const seed = nosqlFiles.find((f) => f.name === 'seed_data.json');
    expect(collections).toBeDefined();
    expect(JSON.parse(collections!.content)).toHaveProperty('Projects');
    expect(seed).toBeDefined();
    expect(JSON.parse(seed!.content).Projects).toHaveLength(1);
  });
});

describe('.NET 10 Clean Architecture Generator (utils/generators/dotnet10Generator.ts)', () => {
  it('generates .NET 10 csproj layers, C# entities, NativeAOT flag, and AppDbContext', () => {
    const solution = generateDotNet10Solution(sampleTables, sampleRelationships, {
      projectName: 'BauCore',
      useCleanArchitecture: true,
      useFastEndpoints: true,
      useNativeAot: true
    });

    expect(solution['BauCore.Domain/BauCore.Domain.csproj']).toContain('<TargetFramework>net10.0</TargetFramework>');
    expect(solution['BauCore.Api/BauCore.Api.csproj']).toContain('<PublishAot>true</PublishAot>');
    expect(solution['BauCore.Domain/Entities/Projects.cs']).toContain('public class Projects');
    expect(solution['BauCore.Domain/Entities/Projects.cs']).toContain('public bool IsActive { get; set; }');
    expect(solution['BauCore.Infrastructure/Persistence/AppDbContext.cs']).toContain('DbSet<Projects>');
    expect(solution['BauCore.Infrastructure/Persistence/AppDbContext.cs']).toContain('DbSet<Tasks>');
  });
});

describe('Node.js Express Backend Generator (utils/generators/nodeGenerator.ts)', () => {
  it('generates valid package.json with matching DB driver and .env configuration', () => {
    const files = generateNodeJs(sampleTables, sampleRelationships, [], makeConfig(DbType.PostgreSQL));
    const pkgFile = files.find((f) => f.name === 'package.json');
    const envFile = files.find((f) => f.name === '.env');

    expect(pkgFile).toBeDefined();
    const pkg = JSON.parse(pkgFile!.content);
    expect(pkg.name).toBe('baustudioapi');
    expect(pkg.dependencies).toHaveProperty('express');
    expect(pkg.dependencies).toHaveProperty('pg');

    expect(envFile).toBeDefined();
    expect(envFile!.content).toContain('DB_DIALECT=postgres');
    expect(envFile!.content).toContain('PORT=4000');
  });

  it('switches driver to sqlite3 for SQLite backend config', () => {
    const files = generateNodeJs(sampleTables, sampleRelationships, [], makeConfig(DbType.SQLite));
    const pkgFile = files.find((f) => f.name === 'package.json');
    expect(JSON.parse(pkgFile!.content).dependencies).toHaveProperty('sqlite3');
  });
});

describe('PHP Backend Generator (utils/generators/phpGenerator.ts)', () => {
  it('generates composer.json with ext-pdo for SQL and mongodb/mongodb for NoSQL', () => {
    const sqlFiles = generatePhp(sampleTables, sampleRelationships, [], makeConfig(DbType.MySQL));
    const sqlComposer = JSON.parse(sqlFiles.find((f) => f.name === 'composer.json')!.content);
    expect(sqlComposer.require).toHaveProperty('ext-pdo');
    expect(sqlFiles.some((f) => f.path.includes('Database.php'))).toBe(true);

    const noSqlFiles = generatePhp(sampleTables, sampleRelationships, [], makeConfig(DbType.NoSQL));
    const noSqlComposer = JSON.parse(noSqlFiles.find((f) => f.name === 'composer.json')!.content);
    expect(noSqlComposer.require).toHaveProperty('mongodb/mongodb');
  });
});
