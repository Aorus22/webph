import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";

declare module "react-router" {
  export interface Route {
    type: string;
    filePath: string;
    loader?: (args: LoaderFunctionArgs) => unknown;
    action?: (args: ActionFunctionArgs) => unknown;
    meta?: (args: MetaArgs) => Meta[] | undefined;
    links?: () => LinkDescriptor[];
    Layout?: React.ComponentType<{ children: React.ReactNode }>;
    default?: React.ComponentType<{}>;
    ErrorBoundary?: React.ComponentType<{ error: unknown }>;
  }

  export interface MetaArgs {
    data: unknown;
    params: Record<string, string>;
    location: Location;
    loaderData: unknown;
  }

  export interface LinkDescriptor {
    rel?: string;
    href?: string;
    crossOrigin?: string;
    as?: string;
    title?: string;
    media?: string;
    integrity?: string;
    preconnect?: string;
    onload?: string;
    nonce?: string;
    referrerPolicy?: string;
  }
}