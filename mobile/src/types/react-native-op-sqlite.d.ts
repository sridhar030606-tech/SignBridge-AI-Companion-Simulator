declare module "react-native-op-sqlite" {
  export interface DB {
    execute(sql: string, params?: any[]): {
      rows?: {
        _array: any[];
        length: number;
        item(index: number): any;
      };
      rowsAffected?: number;
      insertId?: number;
    };
  }

  export function open(options: { name: string; location?: string }): DB;
}
