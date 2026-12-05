import { notImplemented } from '../not-implemented.ts';

interface ReadRequest {
  url: string;
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  options?: RequestInit;
}

export async function readRemote(request: unknown): Promise<unknown> {
  // The transport accepts dynamic configuration objects: inspect the URL without copying or coercing it.
  if (
    !request ||
    typeof request !== 'object' ||
    typeof (request as ReadRequest).url !== 'string'
  ) {
    return notImplemented('GC.Data.Table.fetch HTTP transport');
  }
  // The caller supplies the remaining optional transport fields under the read-request contract.
  const config = request as ReadRequest;
  const method = config.method ?? 'GET';
  // The body is normalized below; preserve the existing request fields and their enumeration order.
  const init = { ...config, method, url: config.url } as RequestInit & {
    url: string;
    options?: RequestInit;
  };
  if (config.body !== undefined) {
    init.body = JSON.stringify(config.body);
    init.headers = {
      'Content-Type': 'application/json; charset=utf-8',
      // Headers are merged as enumerable keys, not normalized through Headers (which would alter behavior).
      ...(config.options?.headers as Record<string, string> | undefined),
      ...config.headers,
    };
  } else if (config.options?.headers || config.headers) {
    // Keep the same enumerable-key merge for requests without a body.
    init.headers = {
      ...(config.options?.headers as Record<string, string> | undefined),
      ...config.headers,
    };
  }
  const response = await fetch(config.url, init);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export async function sendRemote(
  request: unknown,
  data: unknown,
  defaultMethod: string,
): Promise<unknown> {
  const body = JSON.stringify(data);
  const options = {
    method: defaultMethod,
    body,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  };
  // Function-valued remote options follow the write callback contract; keep the original invocation.
  if (typeof request === 'function')
    return (request as (data: unknown, options: object) => Promise<unknown>)(
      data,
      options,
    );
  // A URL-bearing configuration is the alternative to the write callback.
  if (
    !request ||
    typeof request !== 'object' ||
    typeof (request as ReadRequest).url !== 'string'
  ) {
    return notImplemented('GC.Data.Table.submitChanges remote transport');
  }
  // The caller supplies the rest of the optional fields under the same transport contract.
  const config = request as ReadRequest;
  const init = {
    ...config,
    method: config.method ?? defaultMethod,
    // Spread the configured enumerable keys in their original precedence order.
    headers: {
      ...options.headers,
      ...(config.options?.headers as Record<string, string> | undefined),
      ...config.headers,
    },
    body,
  };
  const response = await fetch(config.url, init);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
