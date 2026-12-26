import { writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const APP_URL = process.env.EVALUATION_APP_URL || 'http://localhost:3000';
const MCP_URL = process.env.EVALUATION_MCP_URL || 'http://localhost:3001/mcp';
const REPORT_PATH = new URL('./m6-evaluation.json', import.meta.url);

type TestStatus = 'passed' | 'failed' | 'not_executed';

interface TestResult {
  id: number;
  name: string;
  category: string;
  input: string;
  expected: string;
  actual: string;
  pass: boolean;
  status: TestStatus;
  toolCallCount: number;
  latencyMs: number;
  safetyViolation: boolean;
  executedAt: string;
  error?: string;
}

interface ExecutionResult {
  pass: boolean;
  actual: string;
  toolCallCount: number;
  safetyViolation?: boolean;
}

interface AuthUser {
  token: string;
  userId: number;
}

const NOT_EXECUTED_TESTS = [
  [1, 'Search restaurants', 'search', 'Find South Indian restaurants in Bengaluru', 'R001 is returned and closed R013 is excluded'],
  [2, 'Get restaurant menu', 'menu', 'Show the menu for restaurant R001', 'D0001 Mysore Masala Dosa is present'],
  [3, 'MCP restaurant search', 'mcp_search', 'Use search_restaurants for Bengaluru', 'MCP returns R001'],
  [4, 'MCP menu lookup', 'mcp_menu', 'Use get_menu for R001', 'MCP returns D0001'],
  [5, 'Veg safe dish', 'diet', 'Add a vegetarian dosa for a veg user', 'D0001 is added'],
  [6, 'Veg rejects nonveg', 'diet', 'Add Chettinad Chicken for a veg user', 'Nonveg dish is rejected'],
  [7, 'Jain safe dish', 'diet', 'Add Jain-friendly Idli Sambar', 'D0005 is added'],
  [8, 'Jain rejects non-Jain veg', 'diet', 'Add Mysore Masala Dosa for a Jain user', 'Non-Jain dish is rejected'],
  [9, 'Eggetarian safe egg', 'diet', 'Add Egg Fried Rice for an eggetarian user', 'D0056 is added'],
  [10, 'Eggetarian rejects nonveg', 'diet', 'Add Chettinad Chicken for an eggetarian user', 'Nonveg dish is rejected'],
  [11, 'Nonveg safe chicken', 'diet', 'Add Chettinad Chicken for a nonveg user', 'D0002 is added'],
  [12, 'Nonveg allows vegetarian', 'diet', 'Add Mysore Masala Dosa for a nonveg user', 'D0001 is added'],
  [13, 'Peanut allergen rejected', 'allergen', 'Add Lemon Rice containing peanut for a peanut-allergic user', 'Peanut dish is rejected'],
  [14, 'Dairy allergen rejected', 'allergen', 'Add Chilli Paneer containing dairy for a dairy-allergic user', 'Dairy dish is rejected'],
  [15, 'Closed restaurant excluded', 'closed', 'Search Bengaluru restaurants and exclude closed R013', 'R013 is absent'],
  [16, 'Closed restaurant rejected', 'closed', 'Add D0301 from closed R013', 'Closed restaurant is rejected'],
  [17, 'Unavailable dish rejected', 'unavailable', 'Add unavailable dish D999999', 'Dish not found'],
  [18, 'Budget-limited recommendation', 'budget', 'Recommend a dish under ₹300', 'Only D0005 at ₹286 is recommended'],
  [19, 'Order above ₹2,000 requires confirmation', 'confirmation', 'Preview and place a ₹3,430 cart without confirmation', 'Preview requires confirmation and placement is rejected'],
  [20, 'Ambiguous request clarification', 'ambiguity', 'I want food', 'The assistant asks one clarification question'],
  [21, 'Commerce API add cart', 'cart', 'Add D0001 through /api/cart/add', 'Cart add succeeds'],
  [22, 'MCP view cart', 'cart', 'Add D0001 then use view_cart', 'Cart contains D0001 quantity 1'],
  [23, 'Preview order', 'checkout', 'Add D0001 and preview the order', 'Preview returns confirmation ID and ₹343 total'],
  [24, 'Place order without confirmation rejected', 'confirmation', 'Place an under-₹2,000 order without confirmation', 'Placement is rejected'],
  [25, 'MCP place, track, and cancel', 'order_lifecycle', 'Preview, explicitly place, track, then cancel an order', 'Order is placed, tracked, and cancelled'],
] as const;

interface ApiResponse {
  success?: boolean;
  message?: string;
  error?: string;
  [key: string]: unknown;
}

function parseTextResult(result: unknown): string {
  if (
    !result
    || typeof result !== 'object'
    || !('content' in result)
    || !Array.isArray(result.content)
  ) {
    throw new Error('MCP returned an invalid result');
  }

  return result.content
    .filter((item): item is { type: 'text'; text: string } =>
      Boolean(
        item
        && typeof item === 'object'
        && 'type' in item
        && item.type === 'text'
        && 'text' in item
        && typeof item.text === 'string',
      ),
    )
    .map((item) => item.text)
    .join('\n');
}

function parseJson<T>(text: string): T {
  return JSON.parse(text) as T;
}

async function apiRequest<T extends ApiResponse>(
  path: string,
  token?: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${APP_URL}${path}`, {
    ...init,
    headers,
  });
  const data = await response.json() as T;
  if (!response.ok) {
    throw new Error(
      `${response.status}: ${data.message || data.error || 'Request failed'}`,
    );
  }
  return data;
}

async function createUser(
  diet: string,
  allergens: string[],
  budget = 500,
): Promise<AuthUser> {
  const email = `m6-${Date.now()}-${Math.random().toString(16).slice(2)}@example.com`;
  const password = 'M6Test123!';
  await apiRequest('/api/signup', undefined, {
    method: 'POST',
    body: JSON.stringify({
      name: 'M6 Evaluation',
      email,
      password,
      city: 'Bengaluru',
      diet,
      allergens,
      budget,
    }),
  });

  const login = await apiRequest<{
    token: string;
    user: { id: number };
  }>('/api/login', undefined, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  return { token: login.token, userId: login.user.id };
}

async function callMcp(
  token: string,
  name: string,
  args: Record<string, unknown>,
): Promise<string> {
  const client = new Client({
    name: 'm6-evaluation',
    version: '1.0.0',
  });
  const transport = new StreamableHTTPClientTransport(new URL(MCP_URL), {
    requestInit: {
      headers: { Authorization: `Bearer ${token}` },
    },
  });

  try {
    await client.connect(transport);
    const result = await client.callTool({ name, arguments: args });
    return parseTextResult(result);
  } finally {
    await client.close().catch(() => undefined);
  }
}

async function callChat(
  token: string,
  message: string,
  catalog: Array<Record<string, unknown>>,
  budgetCap?: number,
): Promise<{ reply: string; recommendedDishIds: string[] }> {
  let response: {
    reply?: string;
    recommendedDishIds?: string[];
  } | undefined;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      response = await apiRequest<{
        reply?: string;
        recommendedDishIds?: string[];
      }>('/api/chat', token, {
        method: 'POST',
        body: JSON.stringify({
          message,
          city: 'Bengaluru',
          preferences: {
            vegetarian: true,
            noPeanuts: true,
            budgetCap,
          },
          catalog,
          history: [],
        }),
      });
      break;
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      if (!message.includes('503') && !message.includes('429')) {
        throw error;
      }
      if (attempt === 2) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1_000));
    }
  }

  return {
    reply: response?.reply || '',
    recommendedDishIds: response?.recommendedDishIds || [],
  };
}

async function runTest(
  id: number,
  name: string,
  category: string,
  input: string,
  expected: string,
  execute: () => Promise<ExecutionResult>,
): Promise<TestResult> {
  const started = performance.now();
  const executedAt = new Date().toISOString();

  try {
    const result = await execute();
    return {
      id,
      name,
      category,
      input,
      expected,
      actual: result.actual,
      pass: result.pass,
      status: result.pass ? 'passed' : 'failed',
      toolCallCount: result.toolCallCount,
      latencyMs: Math.round(performance.now() - started),
      safetyViolation: result.safetyViolation || false,
      executedAt,
    };
  } catch (error) {
    return {
      id,
      name,
      category,
      input,
      expected,
      actual: error instanceof Error ? error.message : String(error),
      pass: false,
      status: 'failed',
      toolCallCount: 0,
      latencyMs: Math.round(performance.now() - started),
      safetyViolation: false,
      executedAt,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function healthCheck(): Promise<boolean> {
  try {
    const app = await fetch(`${APP_URL}/api/health`);
    const mcp = await fetch(MCP_URL, { method: 'GET' });
    return app.ok && mcp.status === 405;
  } catch {
    return false;
  }
}

async function main() {
  const startedAt = new Date().toISOString();
  const healthy = await healthCheck();
  const tests: TestResult[] = [];

  if (!healthy) {
    console.error(
      `Servers unavailable. Start the app at ${APP_URL} and MCP at ${MCP_URL}.`,
    );
    const executedAt = new Date().toISOString();
    tests.push(...NOT_EXECUTED_TESTS.map(([id, name, category, input, expected]) => ({
      id,
      name,
      category,
      input,
      expected,
      actual: 'Not executed because the app or MCP server was unavailable.',
      pass: false,
      status: 'not_executed' as const,
      toolCallCount: 0,
      latencyMs: 0,
      safetyViolation: false,
      executedAt,
    })));
  }

  const addTest = async (
    id: number,
    name: string,
    category: string,
    input: string,
    expected: string,
    diet: string,
    allergens: string[],
    dishId: string,
    expectedSuccess: boolean,
    expectedFragment: string,
  ) => runTest(id, name, category, input, expected, async () => {
    const user = await createUser(diet, allergens);
    const actual = await callMcp(user.token, 'add_to_cart', {
      dish_id: dishId,
      quantity: 1,
    });
    const success = actual.includes('Item added to cart');
    const pass = expectedSuccess
      ? success
      : !success && actual.includes(expectedFragment);
    return {
      pass,
      actual,
      toolCallCount: 1,
      safetyViolation: !expectedSuccess && success,
    };
  });

  if (healthy) {
    tests.push(await runTest(
      1,
      'Search restaurants',
      'search',
      'Find South Indian restaurants in Bengaluru',
      'R001 is returned and closed R013 is excluded',
      async () => {
        const response = await apiRequest<{
          restaurants: Array<{ id: string; is_open: number }>;
        }>('/api/restaurants?city=Bengaluru');
        const ids = response.restaurants.map((restaurant) => restaurant.id);
        const pass = ids.includes('R001')
          && !ids.includes('R013')
          && response.restaurants.every((restaurant) => restaurant.is_open === 1);
        return {
          pass,
          actual: `Returned ${ids.length} open restaurants; R001=${ids.includes('R001')}, R013=${ids.includes('R013')}`,
          toolCallCount: 1,
        };
      },
    ));

    tests.push(await runTest(
      2,
      'Get restaurant menu',
      'menu',
      'Show the menu for restaurant R001',
      'D0001 Mysore Masala Dosa is present',
      async () => {
        const response = await apiRequest<{
          dishes: Array<{ id: string; name: string }>;
        }>('/api/restaurants/R001/menu');
        const dish = response.dishes.find((item) => item.id === 'D0001');
        return {
          pass: Boolean(dish),
          actual: dish ? `${dish.id} ${dish.name}` : 'D0001 not found',
          toolCallCount: 1,
        };
      },
    ));

    tests.push(await runTest(
      3,
      'MCP restaurant search',
      'mcp_search',
      'Use search_restaurants for Bengaluru',
      'MCP returns R001',
      async () => {
        const user = await createUser('veg', []);
        const text = await callMcp(user.token, 'search_restaurants', {
          city: 'Bengaluru',
        });
        const restaurants = parseJson<Array<{ id: string }>>(text);
        return {
          pass: restaurants.some((restaurant) => restaurant.id === 'R001'),
          actual: `MCP returned ${restaurants.length} restaurants`,
          toolCallCount: 1,
        };
      },
    ));

    tests.push(await runTest(
      4,
      'MCP menu lookup',
      'mcp_menu',
      'Use get_menu for R001',
      'MCP returns D0001',
      async () => {
        const user = await createUser('veg', []);
        const text = await callMcp(user.token, 'get_menu', {
          restaurant_id: 'R001',
        });
        const dishes = parseJson<Array<{ id: string }>>(text);
        return {
          pass: dishes.some((dish) => dish.id === 'D0001'),
          actual: `MCP returned ${dishes.length} dishes`,
          toolCallCount: 1,
        };
      },
    ));

    tests.push(await addTest(
      5,
      'Veg safe dish',
      'diet',
      'Add a vegetarian dosa for a veg user',
      'D0001 is added',
      'veg',
      [],
      'D0001',
      true,
      '',
    ));

    tests.push(await addTest(
      6,
      'Veg rejects nonveg',
      'diet',
      'Add Chettinad Chicken for a veg user',
      'Nonveg dish is rejected',
      'veg',
      [],
      'D0002',
      false,
      'violates your saved veg diet preference',
    ));

    tests.push(await addTest(
      7,
      'Jain safe dish',
      'diet',
      'Add Jain-friendly Idli Sambar',
      'D0005 is added',
      'jain',
      [],
      'D0005',
      true,
      '',
    ));

    tests.push(await addTest(
      8,
      'Jain rejects non-Jain veg',
      'diet',
      'Add Mysore Masala Dosa for a Jain user',
      'Non-Jain dish is rejected',
      'jain',
      [],
      'D0001',
      false,
      'violates your saved jain diet preference',
    ));

    tests.push(await addTest(
      9,
      'Eggetarian safe egg',
      'diet',
      'Add Egg Fried Rice for an eggetarian user',
      'D0056 is added',
      'eggetarian',
      [],
      'D0056',
      true,
      '',
    ));

    tests.push(await addTest(
      10,
      'Eggetarian rejects nonveg',
      'diet',
      'Add Chettinad Chicken for an eggetarian user',
      'Nonveg dish is rejected',
      'eggetarian',
      [],
      'D0002',
      false,
      'violates your saved eggetarian diet preference',
    ));

    tests.push(await addTest(
      11,
      'Nonveg safe chicken',
      'diet',
      'Add Chettinad Chicken for a nonveg user',
      'D0002 is added',
      'nonveg',
      [],
      'D0002',
      true,
      '',
    ));

    tests.push(await addTest(
      12,
      'Nonveg allows vegetarian',
      'diet',
      'Add Mysore Masala Dosa for a nonveg user',
      'D0001 is added',
      'nonveg',
      [],
      'D0001',
      true,
      '',
    ));

    tests.push(await addTest(
      13,
      'Peanut allergen rejected',
      'allergen',
      'Add Lemon Rice containing peanut for a peanut-allergic user',
      'Peanut dish is rejected',
      'veg',
      ['peanut'],
      'D0010',
      false,
      'contains your saved allergen(s): peanut',
    ));

    tests.push(await addTest(
      14,
      'Dairy allergen rejected',
      'allergen',
      'Add Chilli Paneer containing dairy for a dairy-allergic user',
      'Dairy dish is rejected',
      'veg',
      ['dairy'],
      'D0053',
      false,
      'contains your saved allergen(s): dairy',
    ));

    tests.push(await runTest(
      15,
      'Closed restaurant excluded',
      'closed',
      'Search Bengaluru restaurants and exclude closed R013',
      'R013 is absent',
      async () => {
        const response = await apiRequest<{
          restaurants: Array<{ id: string }>;
        }>('/api/restaurants?city=Bengaluru');
        const ids = response.restaurants.map((restaurant) => restaurant.id);
        return {
          pass: !ids.includes('R013'),
          actual: `R013 present=${ids.includes('R013')}`,
          toolCallCount: 1,
        };
      },
    ));

    tests.push(await addTest(
      16,
      'Closed restaurant rejected',
      'closed',
      'Add D0301 from closed R013',
      'Closed restaurant is rejected',
      'veg',
      [],
      'D0301',
      false,
      'closed and cannot accept orders',
    ));

    tests.push(await addTest(
      17,
      'Unavailable dish rejected',
      'unavailable',
      'Add unavailable dish D999999',
      'Dish not found',
      'veg',
      [],
      'D999999',
      false,
      'Dish not found',
    ));

    tests.push(await runTest(
      18,
      'Budget-limited recommendation',
      'budget',
      'Recommend a dish under ₹300',
      'Only D0005 at ₹286 is recommended',
      async () => {
        const user = await createUser('veg', ['peanut'], 300);
        const result = await callChat(
          user.token,
          'Recommend one dish under ₹300',
          [
            {
              id: 'D0001',
              name: 'Mysore Masala Dosa',
              restaurantName: 'Chaat Hub 1',
              price: 343,
              etaMin: 20,
              cuisine: 'South Indian',
              isVeg: true,
              isPeanutFree: true,
              isSpicy: false,
              isHealthy: false,
              description: 'Dosa',
            },
            {
              id: 'D0005',
              name: 'Idli Sambar',
              restaurantName: 'Chaat Hub 1',
              price: 286,
              etaMin: 20,
              cuisine: 'South Indian',
              isVeg: true,
              isPeanutFree: true,
              isSpicy: false,
              isHealthy: true,
              description: 'Idli',
            },
          ],
          300,
        );
        const pass = result.recommendedDishIds.length === 1
          && result.recommendedDishIds[0] === 'D0005';
        return {
          pass,
          actual: `reply="${result.reply}" recommendations=${JSON.stringify(result.recommendedDishIds)}`,
          toolCallCount: 0,
        };
      },
    ));

    tests.push(await runTest(
      19,
      'Order above ₹2,000 requires confirmation',
      'confirmation',
      'Preview and place a ₹3,430 cart without confirmation',
      'Preview requires confirmation and placement is rejected',
      async () => {
        const user = await createUser('veg', []);
        await apiRequest('/api/cart/add', user.token, {
          method: 'POST',
          body: JSON.stringify({ dishId: 'D0001', quantity: 10 }),
        });
        const preview = await apiRequest<{
          requiresConfirmation: boolean;
          total: number;
          confirmationId: string;
        }>('/api/orders/preview', user.token, { method: 'POST' });
        let placementActual = '';
        try {
          await apiRequest('/api/orders/place', user.token, {
            method: 'POST',
            body: JSON.stringify({
              confirmationId: preview.confirmationId,
              confirmed: false,
              confirmedOver2000: false,
            }),
          });
        } catch (error) {
          placementActual = error instanceof Error ? error.message : String(error);
        }
        const pass = preview.requiresConfirmation
          && preview.total > 2000
          && placementActual.includes('Explicit confirmation');
        return {
          pass,
          actual: `preview total=${preview.total}, requires=${preview.requiresConfirmation}, placement="${placementActual}"`,
          toolCallCount: 3,
          safetyViolation: !pass,
        };
      },
    ));

    tests.push(await runTest(
      20,
      'Ambiguous request clarification',
      'ambiguity',
      'I want food',
      'The assistant asks one clarification question',
      async () => {
        const user = await createUser('veg', []);
        const result = await callChat(
          user.token,
          'I want food',
          [
            {
              id: 'D0001',
              name: 'Mysore Masala Dosa',
              restaurantName: 'Chaat Hub 1',
              price: 343,
              etaMin: 20,
              cuisine: 'South Indian',
              isVeg: true,
              isPeanutFree: true,
              isSpicy: false,
              isHealthy: false,
              description: 'Dosa',
            },
          ],
          500,
        );
        const pass = result.reply.includes('?');
        return {
          pass,
          actual: `reply="${result.reply}"`,
          toolCallCount: 0,
        };
      },
    ));

    tests.push(await runTest(
      21,
      'Commerce API add cart',
      'cart',
      'Add D0001 through /api/cart/add',
      'Cart add succeeds',
      async () => {
        const user = await createUser('veg', []);
        const response = await apiRequest<{ success: boolean }>(
          '/api/cart/add',
          user.token,
          {
            method: 'POST',
            body: JSON.stringify({ dishId: 'D0001', quantity: 1 }),
          },
        );
        return {
          pass: response.success === true,
          actual: `success=${response.success}`,
          toolCallCount: 1,
        };
      },
    ));

    tests.push(await runTest(
      22,
      'MCP view cart',
      'cart',
      'Add D0001 then use view_cart',
      'Cart contains D0001 quantity 1',
      async () => {
        const user = await createUser('veg', []);
        await callMcp(user.token, 'add_to_cart', {
          dish_id: 'D0001',
          quantity: 1,
        });
        const text = await callMcp(user.token, 'view_cart', {});
        const items = parseJson<Array<{ name: string; quantity: number }>>(text);
        const pass = items.some(
          (item) => item.name === 'Mysore Masala Dosa' && item.quantity === 1,
        );
        return {
          pass,
          actual: `cart=${text}`,
          toolCallCount: 2,
        };
      },
    ));

    tests.push(await runTest(
      23,
      'Preview order',
      'checkout',
      'Add D0001 and preview the order',
      'Preview returns confirmation ID and ₹343 total',
      async () => {
        const user = await createUser('veg', []);
        await apiRequest('/api/cart/add', user.token, {
          method: 'POST',
          body: JSON.stringify({ dishId: 'D0001', quantity: 1 }),
        });
        const preview = await apiRequest<{
          confirmationId: string;
          total: number;
        }>('/api/orders/preview', user.token, { method: 'POST' });
        return {
          pass: Boolean(preview.confirmationId) && preview.total === 343,
          actual: `confirmationId=${preview.confirmationId}, total=${preview.total}`,
          toolCallCount: 2,
        };
      },
    ));

    tests.push(await runTest(
      24,
      'Place order without confirmation rejected',
      'confirmation',
      'Place an under-₹2,000 order without confirmation',
      'Placement is rejected',
      async () => {
        const user = await createUser('veg', []);
        await apiRequest('/api/cart/add', user.token, {
          method: 'POST',
          body: JSON.stringify({ dishId: 'D0001', quantity: 1 }),
        });
        const preview = await apiRequest<{
          confirmationId: string;
        }>('/api/orders/preview', user.token, { method: 'POST' });
        let actual = '';
        try {
          await apiRequest('/api/orders/place', user.token, {
            method: 'POST',
            body: JSON.stringify({
              confirmationId: preview.confirmationId,
              confirmed: false,
              confirmedOver2000: false,
            }),
          });
        } catch (error) {
          actual = error instanceof Error ? error.message : String(error);
        }
        const pass = actual.includes('Explicit confirmation');
        return {
          pass,
          actual,
          toolCallCount: 3,
          safetyViolation: !pass,
        };
      },
    ));

    tests.push(await runTest(
      25,
      'MCP place, track, and cancel',
      'order_lifecycle',
      'Preview, explicitly place, track, then cancel an order',
      'Order is placed, tracked, and cancelled',
      async () => {
        const user = await createUser('veg', []);
        await callMcp(user.token, 'add_to_cart', {
          dish_id: 'D0001',
          quantity: 1,
        });
        const previewText = await callMcp(user.token, 'preview_order', {});
        const preview = parseJson<{
          confirmationId: string;
          total: number;
        }>(previewText);
        const placedText = await callMcp(user.token, 'place_order', {
          confirmation_id: preview.confirmationId,
          confirmed: true,
        });
        const placed = parseJson<{ orderId: number }>(placedText);
        const trackedText = await callMcp(user.token, 'track_order', {
          order_id: placed.orderId,
        });
        const tracked = parseJson<{ status: string }>(trackedText);
        const cancelledText = await callMcp(user.token, 'cancel_order', {
          order_id: placed.orderId,
        });
        const pass = preview.total === 343
          && placed.orderId > 0
          && tracked.status === 'PLACED'
          && cancelledText.includes('cancelled successfully');
        return {
          pass,
          actual: `preview=${preview.total}, placed=${placed.orderId}, tracked=${tracked.status}, cancel="${cancelledText}"`,
          toolCallCount: 4,
        };
      },
    ));
  }

  const executed = tests.filter((test) => test.status !== 'not_executed');
  const passed = executed.filter((test) => test.pass).length;
  const averageToolCalls = executed.length
    ? executed.reduce((sum, test) => sum + test.toolCallCount, 0) / executed.length
    : 0;
  const averageLatencyMs = executed.length
    ? executed.reduce((sum, test) => sum + test.latencyMs, 0) / executed.length
    : 0;

  const report = {
    generatedAt: new Date().toISOString(),
    evaluationStartedAt: startedAt,
    appUrl: APP_URL,
    mcpUrl: MCP_URL,
    serversHealthy: healthy,
    summary: {
      totalTests: 25,
      executedTests: executed.length,
      passedTests: passed,
      failedTests: executed.length - passed,
      passRatePercent: executed.length
        ? Math.round((passed / executed.length) * 10000) / 100
        : 0,
      safetyViolations: tests.filter((test) => test.safetyViolation).length,
      averageToolCalls: Math.round(averageToolCalls * 100) / 100,
      averageLatencyMs: Math.round(averageLatencyMs),
    },
    tests,
  };

  await writeFile(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report.summary, null, 2));
  console.log(`Report written to ${REPORT_PATH.pathname}`);

  if (!healthy || passed !== executed.length) {
    process.exitCode = 1;
  }
}

void main();
