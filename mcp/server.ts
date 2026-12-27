import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import express from 'express';
import type { Request, Response } from 'express';
import { pathToFileURL } from 'url';
import db from '../src/database/db';
import {
  getSafetyDish,
  validateCartSafety,
  validateDishSafety
} from '../src/safety';

const mcpApp = express();
mcpApp.use(express.json());
const MCP_PORT = Number(process.env.MCP_PORT) || 3001;

export function createMcpServer() {
  const server = new McpServer({
    name: 'twiggy-genie',
    version: '1.0.0'
  });

  Object.assign(server, {
    onerror: (error: Error) => {
      console.error('[MCP server error]', error);
    }
  });

  registerTools(server);
  return server;
}

function getUser(token?: string) {
  if (!token) return null;

  return db.prepare(`
    SELECT users.*
    FROM sessions
    JOIN users ON sessions.user_id = users.id
    WHERE sessions.token = ?
  `).get(token) as any;
}

function getBearerToken(authorization?: string): string | undefined {
  if (!authorization) return undefined;
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || undefined;
}

function registerTools(server: McpServer) {
// Tool 1: Search Restaurants
server.tool(
  'search_restaurants',
  'Search restaurants by city and cuisine',
  {
    city: z.string(),
    cuisine: z.string().optional()
  },
  async ({ city, cuisine }, extra) => {
    const authHeader = extra.requestInfo?.headers?.authorization;
    const token = typeof authHeader === 'string'
      ? getBearerToken(authHeader)
      : undefined;
    const user = getUser(token);

    if (!user) {
      return { content: [{ type: 'text', text: 'Authentication required' }] };
    }

    let query = 'SELECT * FROM restaurants WHERE city = ? AND is_open = 1';
    const params: any[] = [city];

    if (cuisine) {
      query += ' AND cuisines LIKE ?';
      params.push(`%${cuisine}%`);
    }

    const results = db.prepare(query).all(...params);

    return {
      content: [{
        type: 'text',
        text: JSON.stringify(results)
      }]
    };
  }
);

// Tool 2: Get Menu
server.tool(
  'get_menu',
  'Get restaurant dishes',
  { restaurant_id: z.string() },
  async ({ restaurant_id }, extra) => {
    const authHeader = extra.requestInfo?.headers?.authorization;
    const token = typeof authHeader === 'string'
      ? getBearerToken(authHeader)
      : undefined;
    if (!getUser(token)) {
      return { content: [{ type: 'text', text: 'Authentication required' }] };
    }

    const dishes = db.prepare(
      'SELECT * FROM dishes WHERE restaurant_id = ?'
    ).all(restaurant_id);

    return {
      content: [{ type: 'text', text: JSON.stringify(dishes) }]
    };
  }
);

// Tool 3: Add to Cart
server.tool(
  'add_to_cart',
  'Add dish to user cart',
  {
    dish_id: z.string(),
    quantity: z.number().int().min(1).default(1)
  },
  async ({ dish_id, quantity }, extra) => {
    const authHeader = extra.requestInfo?.headers?.authorization;
    const token = typeof authHeader === 'string'
      ? getBearerToken(authHeader)
      : undefined;
    const user = getUser(token);

    if (!user) {
      return { content: [{ type: 'text', text: 'Authentication required' }] };
    }

    const dish = getSafetyDish(dish_id);

    if (!dish) {
      return { content: [{ type: 'text', text: 'Dish not found' }] };
    }

    const safety = validateDishSafety(user, dish);
    if (!safety.ok) {
      return { content: [{ type: 'text', text: safety.message }] };
    }

    db.prepare(`
      INSERT INTO cart_items (user_id, dish_id, quantity)
      VALUES (?, ?, ?)
      ON CONFLICT(user_id, dish_id)
      DO UPDATE SET quantity = quantity + excluded.quantity
    `).run(user.id, dish_id, quantity);

    return {
      content: [{ type: 'text', text: 'Item added to cart' }]
    };
  }
);

// Tool 4: View Cart
server.tool(
  'view_cart',
  'View current user cart',
  {},
  async (_args, extra) => {
    const authHeader = extra.requestInfo?.headers?.authorization;
    const token = typeof authHeader === 'string'
      ? getBearerToken(authHeader)
      : undefined;
    const user = getUser(token);

    if (!user) {
      return { content: [{ type: 'text', text: 'Authentication required' }] };
    }

    const items = db.prepare(`
      SELECT dishes.name, dishes.price, cart_items.quantity
      FROM cart_items
      JOIN dishes ON cart_items.dish_id = dishes.id
      WHERE cart_items.user_id = ?
    `).all(user.id);

    return {
      content: [{ type: 'text', text: JSON.stringify(items) }]
    };
  }
);
// Tool 5: Preview Order
server.tool(
  'preview_order',
  'Preview cart and generate order confirmation ID',
  {},
  async (_args, extra) => {
    const authHeader = extra.requestInfo?.headers?.authorization;
    const token = typeof authHeader === 'string'
      ? getBearerToken(authHeader)
      : undefined;
    const user = getUser(token);

    if (!user) {
      return {
        content: [{ type: 'text', text: 'Authentication required' }]
      };
    }

    const safety = validateCartSafety(user, user.id);
    if (!safety.ok) {
      return {
        content: [{ type: 'text', text: safety.message }]
      };
    }

    const items = safety.items.map((item) => ({
      name: item.name,
      price: item.price,
      quantity: item.quantity
    }));

    if (items.length === 0) {
      return {
        content: [{ type: 'text', text: 'Your cart is empty' }]
      };
    }

    const total = safety.total;

    const confirmationId = crypto.randomUUID();

    db.prepare(`
      INSERT INTO orders (user_id, total, status, confirmation_id)
      VALUES (?, ?, 'PENDING', ?)
    `).run(user.id, total, confirmationId);

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          items,
          total,
          confirmationId,
          requiresConfirmation: total > 2000,
          message: 'Order preview ready. Confirm before placing the order.'
        })
      }]
    };
  }
);
// Tool 6: Place Order
server.tool(
  'place_order',
  'Place an order after user confirmation',
  {
    confirmation_id: z.string(),
    confirmed: z.boolean().optional(),
    confirmed_over_2000: z.boolean().optional()
  },
  async ({ confirmation_id, confirmed, confirmed_over_2000 }, extra) => {
    const authHeader = extra.requestInfo?.headers?.authorization;
    const token = typeof authHeader === 'string'
      ? getBearerToken(authHeader)
      : undefined;
    const user = getUser(token);

    if (!user) {
      return {
        content: [{ type: 'text', text: 'Authentication required' }]
      };
    }

    const order = db.prepare(`
      SELECT * FROM orders
      WHERE confirmation_id = ?
      AND user_id = ?
      AND status = 'PENDING'
    `).get(confirmation_id, user.id) as any;

    if (!order) {
      return {
        content: [{ type: 'text', text: 'Invalid or already used confirmation ID' }]
      };
    }

    const safety = validateCartSafety(user, user.id);
    if (!safety.ok) {
      return {
        content: [{ type: 'text', text: safety.message }]
      };
    }

    const items = safety.items;

    if (items.length === 0) {
      return {
        content: [{ type: 'text', text: 'Cart is empty' }]
      };
    }

    const hasExplicitConfirmation =
      confirmed === true
      || (order.total > 2000 && confirmed_over_2000 === true);

    if (!hasExplicitConfirmation) {
      return {
        content: [{
          type: 'text',
          text: order.total > 2000
            ? 'Explicit confirmation is required for orders over ₹2,000.'
            : 'Explicit confirmation is required before placing an order.'
        }]
      };
    }

    const placeOrder = db.transaction(() => {
      for (const item of items) {
        db.prepare(`
          INSERT INTO order_items (order_id, dish_id, quantity, price)
          VALUES (?, ?, ?, ?)
        `).run(order.id, item.dish_id, item.quantity, item.price);
      }

      db.prepare(`
        UPDATE orders SET status = 'PLACED' WHERE id = ?
      `).run(order.id);

      db.prepare(`
        DELETE FROM cart_items WHERE user_id = ?
      `).run(user.id);
    });

    placeOrder();

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          message: 'Order placed successfully',
          orderId: order.id,
          total: order.total,
          status: 'PLACED'
        })
      }]
    };
  }
);
// Tool 7: Track Order
server.tool(
  'track_order',
  'Track order status using order ID',
  {
    order_id: z.number().int()
  },
  async ({ order_id }, extra) => {
    const authHeader = extra.requestInfo?.headers?.authorization;
    const token = typeof authHeader === 'string'
      ? getBearerToken(authHeader)
      : undefined;
    const user = getUser(token);

    if (!user) {
      return {
        content: [{ type: 'text', text: 'Authentication required' }]
      };
    }

    const order = db.prepare(`
      SELECT id, total, status, created_at
      FROM orders
      WHERE id = ? AND user_id = ?
    `).get(order_id, user.id);

    if (!order) {
      return {
        content: [{ type: 'text', text: 'Order not found' }]
      };
    }

    return {
      content: [{
        type: 'text',
        text: JSON.stringify(order)
      }]
    };
  }
);
// Tool 8: Cancel Order
server.tool(
  'cancel_order',
  'Cancel an order that has not yet been accepted',
  {
    order_id: z.number().int()
  },
  async ({ order_id }, extra) => {
    const authHeader = extra.requestInfo?.headers?.authorization;
    const token = typeof authHeader === 'string'
      ? getBearerToken(authHeader)
      : undefined;
    const user = getUser(token);

    if (!user) {
      return {
        content: [{ type: 'text', text: 'Authentication required' }]
      };
    }

    const result = db.prepare(`
      UPDATE orders
      SET status = 'CANCELLED'
      WHERE id = ?
      AND user_id = ?
      AND status = 'PLACED'
    `).run(order_id, user.id);

    if (result.changes === 0) {
      return {
        content: [{
          type: 'text',
          text: 'Order not found or cannot be cancelled'
        }]
      };
    }

    return {
      content: [{
        type: 'text',
        text: `Order ${order_id} cancelled successfully`
      }]
    };
  }
);
}

export async function handleMcpRequest(req: Request, res: Response) {
  const server = createMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  });

    transport.onerror = (error) => {
      console.error('[MCP transport error]', error);
    };

    res.once('close', () => {
      void server.close().catch((error) => {
        console.error('[MCP server cleanup failed]', error);
      });
    });

    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      console.error('[MCP request failed]', {
        method: req.method,
        url: req.originalUrl,
        rpcMethod: req.body?.method
      }, error);

      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: '2.0',
          error: {
            code: -32603,
            message: 'Internal server error'
          },
          id: req.body?.id ?? null
        });
      }
    }
}

async function startMcpServer() {
  mcpApp.post('/mcp', handleMcpRequest);
  mcpApp.get('/mcp', (req, res) => {
    res.status(405).send('Use POST for MCP requests');
  });

  mcpApp.listen(MCP_PORT, () => {
    console.log(`Twiggy MCP Server listening on port ${MCP_PORT}`);
  });
}

const isDirectRun = process.argv[1]
  && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isDirectRun) {
  startMcpServer().catch(console.error);
}