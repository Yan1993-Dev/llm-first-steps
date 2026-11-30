const orders: Record<string, string> = {
    "1001": "paid, waiting for shipment",
    "1002": "delivered",
};

export function getOrderStatus(orderId: string): string {
    if (!/^\d{4}$/.test(orderId)) {
        return "error: invalid order ID format (expected 4 digits)";
    }
    return orders[orderId] ?? "order not found";
}