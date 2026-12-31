#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/2eec069a0cb9281e85b9ec06838e58a22bbcec8e4aff9528fe81498fe6504c10/contract';
import endContract from '../../snapshots/2eec069a0cb9281e85b9ec06838e58a22bbcec8e4aff9528fe81498fe6504c10/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b3f701a44f41dd28733dd762d89b12ca156b27f0eb288f4622f359f89a29cff9/contract';
import startContract from '../../snapshots/b3f701a44f41dd28733dd762d89b12ca156b27f0eb288f4622f359f89a29cff9/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'Expense',
        constraint: 'Expense_categoryId_fkey',
        kind: 'foreignKey',
      }),
      this.alterColumnType({ schema: 'public', table: 'Expense', column: 'date', type: 'date' }),
      this.addForeignKey({
        schema: 'public',
        table: 'Expense',
        foreignKey: {
          name: 'Expense_categoryId_fkey',
          columns: ['categoryId'],
          references: { schema: 'public', table: 'Category', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
