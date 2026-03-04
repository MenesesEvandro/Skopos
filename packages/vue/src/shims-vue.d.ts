declare module "vue" {
  export function inject<T>(key: unknown, defaultValue?: T): T;

  export interface App {
    provide(key: unknown, value: unknown): void;
    config: {
      globalProperties: Record<string, unknown>;
    };
  }

  export interface Plugin {
    install(app: App, ...options: unknown[]): unknown;
  }

  export interface InjectionKey<T> {
    readonly __skoposInjectionType__?: T;
  }
}
