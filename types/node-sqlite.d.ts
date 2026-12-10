declare module "node:sqlite" {
  export type SQLInputValue = string | number | bigint | Uint8Array | null

  export interface StatementSync {
    run(...values: SQLInputValue[]): { changes: number | bigint; lastInsertRowid: number | bigint }
    get(...values: SQLInputValue[]): unknown
    all(...values: SQLInputValue[]): unknown[]
  }

  export class DatabaseSync {
    constructor(path: string, options?: { enableForeignKeyConstraints?: boolean })
    exec(sql: string): void
    prepare(sql: string): StatementSync
    close(): void
  }
}
