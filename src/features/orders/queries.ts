import "server-only";
import { all, one } from "@/lib/db";
import type { Order, User } from "@/lib/types";

type OrderWithSummary = Order & { summary: string; image: string; customer: string; status: string; method: string };
type OrderDetails = Order & {
  reference: string;
  status: string;
  method: string;
  card: string | null;
  customer: string;
  email: string;
};
export type OrderItem = {
  product_id: number;
  product_name: string;
  unit_price_kobo: number;
  quantity: number;
  image: string;
};

const ORDERS_WITH_SUMMARY = `
  SELECT o.*, u.name AS customer, p.status, p.method,
         group_concat(i.quantity || ' × ' || i.product_name, ', ') AS summary,
         max(pr.image) AS image
  FROM orders o
  JOIN users u ON u.id = o.user_id
  JOIN payments p ON p.order_id = o.id
  JOIN order_items i ON i.order_id = o.id
  JOIN products pr ON pr.id = i.product_id`;

export function listCustomerOrders(userId: number): OrderWithSummary[] {
  return all<OrderWithSummary>(`${ORDERS_WITH_SUMMARY} WHERE o.user_id = ? GROUP BY o.id ORDER BY o.id DESC`, userId);
}

export function listAllOrders(): OrderWithSummary[] {
  return all<OrderWithSummary>(`${ORDERS_WITH_SUMMARY} GROUP BY o.id ORDER BY o.id DESC`);
}

export function findOrderForUser(orderId: string, user: User): OrderDetails | undefined {
  return one<OrderDetails>(
    `SELECT o.*, p.reference, p.status, p.method, u.name AS customer, u.email,
            g.card_brand || ' ending ' || g.card_last4 AS card
     FROM orders o
     JOIN payments p ON p.order_id = o.id
     JOIN users u ON u.id = o.user_id
     LEFT JOIN gateway_transactions g ON g.reference = p.reference
     WHERE o.id = ? AND (o.user_id = ? OR ? = 'admin')`,
    orderId, user.id, user.role,
  );
}

export function listOrderItems(orderId: number): OrderItem[] {
  return all<OrderItem>(
    `SELECT i.*, p.image
     FROM order_items i
     JOIN products p ON p.id = i.product_id
     WHERE i.order_id = ?`,
    orderId,
  );
}
