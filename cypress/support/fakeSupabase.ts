/**
 * Answers every Supabase request in the browser, so the tests never read or
 * change real data and need no password. Only used by the tests.
 */
type Row = Record<string, any>;
type TableName =
  | 'users'
  | 'trips'
  | 'flights'
  | 'flight_stops'
  | 'boarding_passes'
  | 'hotels'
  | 'tickets'
  | 'ticket_files'
  | 'checklist_items'
  | 'notes'
  | 'documents'
  | 'plans';

export interface FakeSupabase extends Record<TableName, Row[]> {
  /** Paths of the uploaded files. */
  files: string[];
  /** Makes requests to these tables, or 'storage', fail. */
  failing: string[];
  /** Every request fails, as if there is no internet. */
  isOffline: boolean;
}

export const TEST_USER = {
  id: 'user-1',
  name: 'Test Traveler',
  email: 'test@example.com',
  password: 'Password123',
};

export const RECOVERY_CODE = '123456';

const ONE_PIXEL_PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

/** Which rows the database also deletes, or returns inside another row. */
const CHILDREN: Partial<Record<TableName, [TableName, string][]>> = {
  trips: [
    ['flights', 'trip_id'],
    ['hotels', 'trip_id'],
    ['tickets', 'trip_id'],
    ['checklist_items', 'trip_id'],
    ['notes', 'trip_id'],
    ['documents', 'trip_id'],
    ['plans', 'trip_id'],
  ],
  flights: [
    ['flight_stops', 'flight_id'],
    ['boarding_passes', 'flight_id'],
  ],
  flight_stops: [['boarding_passes', 'stop_id']],
  tickets: [['ticket_files', 'ticket_id']],
};

function toUser(user: Row) {
  return {
    id: user.id,
    aud: 'authenticated',
    role: 'authenticated',
    email: user.email,
    app_metadata: {},
    user_metadata: { full_name: user.name },
    identities: [{ id: user.id }],
    created_at: '2027-01-01T00:00:00Z',
  };
}

function toSession(user: Row) {
  const encode = (value: object) => btoa(JSON.stringify(value)).replace(/=/g, '');
  const expiresAt = Math.floor(Date.now() / 1000) + 3600;
  const payload = { sub: user.id, email: user.email, exp: expiresAt };
  return {
    access_token: `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.c2ln`,
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: expiresAt,
    refresh_token: 'refresh-token',
    user: toUser(user),
  };
}

/** Understands the filters that the app uses: eq and in. */
function matches(row: Row, params: URLSearchParams): boolean {
  return [...params].every(([column, filter]) => {
    if (filter.startsWith('eq.')) return String(row[column]) === filter.slice(3);
    if (filter.startsWith('in.(')) {
      const values = filter.slice(4, -1).replace(/"/g, '').split(',');
      return values.includes(String(row[column]));
    }
    return true;
  });
}

export function startFakeSupabase(data: Partial<FakeSupabase> = {}): FakeSupabase {
  const db: FakeSupabase = {
    users: [{ ...TEST_USER }],
    trips: [],
    flights: [],
    flight_stops: [],
    boarding_passes: [],
    hotels: [],
    tickets: [],
    ticket_files: [],
    checklist_items: [],
    notes: [],
    documents: [],
    plans: [],
    files: [],
    failing: [],
    isOffline: false,
    ...data,
  };
  let lastId = 0;

  const withChildren = (table: TableName, row: Row): Row => {
    const children = (CHILDREN[table] ?? []).map(([child, key]) => [
      child,
      db[child]
        .filter((item) => item[key] === row.id)
        .map((item) => withChildren(child, item)),
    ]);
    return { ...row, ...Object.fromEntries(children) };
  };

  const remove = (table: TableName, rows: Row[]) => {
    db[table] = db[table].filter((row) => !rows.includes(row));
    (CHILDREN[table] ?? []).forEach(([child, key]) =>
      remove(
        child,
        db[child].filter((item) => rows.some((row) => row.id === item[key])),
      ),
    );
  };

  const insert = (table: TableName, values: Row): Row => {
    lastId += 1;
    const row = {
      id: `${table}-${lastId}`,
      // Only the checklist uses this, a stop has its own position.
      position: 100 + lastId,
      created_at: `2027-01-01T00:00:00.${String(lastId).padStart(6, '0')}`,
      ...values,
    };
    db[table].push(row);
    return row;
  };

  const answerTable = (method: string, table: TableName, url: URL, body: any) => {
    const found = db[table].filter((row) => matches(row, url.searchParams));
    if (method === 'GET') return found.map((row) => withChildren(table, row));
    if (method === 'DELETE') {
      remove(table, found);
      return [];
    }
    if (method === 'PATCH') {
      found.forEach((row) => Object.assign(row, body));
      return found.map((row) => withChildren(table, row));
    }
    const rows: Row[] = Array.isArray(body) ? body : [body];
    return rows.map((values) => {
      const existing = db[table].find((row) => row.id === values.id);
      return withChildren(
        table,
        existing ? Object.assign(existing, values) : insert(table, values),
      );
    });
  };

  const answerAuth = (method: string, action: string, body: any): [number, object] => {
    const user = db.users.find((item) => item.email === body?.email);
    const fail = (code: string): [number, object] => [
      400,
      { error_code: code, msg: code },
    ];

    if (action === 'token') {
      return user?.password === body.password && user !== undefined
        ? [200, toSession(user)]
        : fail('invalid_credentials');
    }
    if (action === 'signup') {
      if (user !== undefined) return fail('user_already_exists');
      const created = {
        id: `user-${db.users.length + 1}`,
        name: body.data.full_name,
        email: body.email,
        password: body.password,
      };
      db.users.push(created);
      return [200, toSession(created)];
    }
    if (action === 'verify') {
      return body.token === RECOVERY_CODE && user !== undefined
        ? [200, toSession(user)]
        : fail('otp_expired');
    }
    if (action === 'user' && method === 'PUT') {
      if (body.password !== undefined) db.users[0].password = body.password;
      if (body.data !== undefined) db.users[0].name = body.data.full_name;
      return [200, toUser(db.users[0])];
    }
    return [200, {}];
  };

  cy.intercept({ url: /\/(auth|rest|storage)\/v1\// }, (req) => {
    const url = new URL(req.url);
    const [, service, , ...rest] = url.pathname.split('/');
    const target = rest.join('/');
    const reply = (statusCode: number, body: any, headers: Record<string, string> = {}) =>
      req.reply({
        statusCode,
        body,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE',
          'access-control-allow-headers': String(
            req.headers['access-control-request-headers'] ?? '*',
          ),
          ...headers,
        },
      });

    if (db.isOffline) {
      req.reply({ forceNetworkError: true });
      return;
    }
    if (req.method === 'OPTIONS') {
      reply(204, '');
      return;
    }
    const name = service === 'rest' ? target : service;
    if (db.failing.includes(name)) {
      reply(500, { message: 'The test makes this request fail' });
      return;
    }
    const isJson = String(req.headers['content-type'] ?? '').includes('json');
    const body =
      isJson && typeof req.body === 'string' && req.body !== ''
        ? JSON.parse(req.body)
        : req.body;

    if (service === 'auth') {
      reply(...answerAuth(req.method, target, body));
      return;
    }
    if (service === 'storage') {
      const path = target.split('/documents/')[1];
      if (req.method === 'DELETE') {
        db.files = db.files.filter((file) => !body.prefixes.includes(file));
        reply(200, []);
      } else if (target.startsWith('object/list/')) {
        const start = `${body.prefix}/`;
        const own = db.files.filter((file) => file.startsWith(start));
        const names = own.map((file) => ({ name: file.slice(start.length) }));
        reply(200, names.slice(body.offset, body.offset + body.limit));
      } else if (target.startsWith('object/sign/') && req.method === 'POST') {
        reply(200, { signedURL: `/object/sign/documents/${path}?token=test` });
      } else if (req.method === 'GET') {
        const image = Uint8Array.from(atob(ONE_PIXEL_PNG), (char) => char.charCodeAt(0));
        reply(200, image.buffer, { 'content-type': 'image/png' });
      } else {
        db.files.push(path);
        reply(200, { Id: path, Key: `documents/${path}` });
      }
      return;
    }

    if (target === 'rpc/delete_account') {
      // The database also deletes the trips of the account.
      db.users.shift();
      remove('trips', db.trips);
      reply(204, '');
      return;
    }

    const rows = answerTable(req.method, target as TableName, url, body);
    const wantsOne = String(req.headers.accept).includes('pgrst.object');
    reply(200, wantsOne ? rows[0] : rows, { 'content-type': 'application/json' });
  });

  return db;
}
