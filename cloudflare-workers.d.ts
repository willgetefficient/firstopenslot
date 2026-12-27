declare module "cloudflare:workers" {
  export const env: {
    ASSETS?: Fetcher;
    DB?: {
      prepare: (query: string) => {
        bind: (...values: unknown[]) => {
          all: <T>() => Promise<{ results?: T[] }>;
          run: () => Promise<unknown>;
        };
        all: <T>() => Promise<{ results?: T[] }>;
        run: () => Promise<unknown>;
      };
      exec: (query: string) => Promise<unknown>;
    };
  };
}
