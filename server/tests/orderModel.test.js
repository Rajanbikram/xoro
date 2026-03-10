// =============================================
// orderController.test.js - Testing Order Controller
// =============================================

// ── Mock entire admin index (stops hasMany error) ──
jest.mock('../Model/admin/index.js', () => ({
  Order    : { findAll: jest.fn(), count: jest.fn(), findByPk: jest.fn() },
  OrderItem: {},
  Product  : {},
}));

const orderController        = require('../Controller/admin/orderController');
const { Order }              = require('../Model/admin/index.js');

// ── Mock Response Helper ───────────────────────────────
const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json   = jest.fn().mockReturnValue(res);
  return res;
};

// =============================================
describe('Order Controller', () => {

  // ---- Test 1: getAll - return all orders ----
  it('should return all orders', async () => {
    const fakeOrders = [
      { id: 1, order_number: 'ORD-001', status: 'Pending',   total_amount: 199.99 },
      { id: 2, order_number: 'ORD-002', status: 'Delivered', total_amount: 299.99 },
    ];

    Order.findAll.mockResolvedValue(fakeOrders);

    const req = {};
    const res = mockResponse();

    await orderController.getAll(req, res);

    expect(Order.findAll).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ orders: fakeOrders });
  });

  // ---- Test 2: getAll - handle server error ----
  it('should return 500 if getAll fails', async () => {
    Order.findAll.mockRejectedValue(new Error('DB error'));

    const req = {};
    const res = mockResponse();

    await orderController.getAll(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: 'DB error' });
  });

  // ---- Test 3: getStats - return order stats ----
  it('should return order stats', async () => {
    Order.count
      .mockResolvedValueOnce(10)  // total
      .mockResolvedValueOnce(3)   // pending
      .mockResolvedValueOnce(2)   // inTransit
      .mockResolvedValueOnce(4)   // delivered
      .mockResolvedValueOnce(1);  // cancelled

    const req = {};
    const res = mockResponse();

    await orderController.getStats(req, res);

    expect(res.json).toHaveBeenCalledWith({
      total     : 10,
      pending   : 3,
      inTransit : 2,
      delivered : 4,
      cancelled : 1,
    });
  });

  // ---- Test 4: updateStatus - success ----
  it('should update order status successfully', async () => {
    const fakeOrder = {
      id    : 1,
      status: 'Pending',
      update: jest.fn().mockResolvedValue({ id: 1, status: 'Delivered' }),
    };

    Order.findByPk.mockResolvedValue(fakeOrder);

    const req = { params: { id: 1 }, body: { status: 'Delivered' } };
    const res = mockResponse();

    await orderController.updateStatus(req, res);

    expect(Order.findByPk).toHaveBeenCalledWith(1);
    expect(fakeOrder.update).toHaveBeenCalledWith({ status: 'Delivered' });
  });

  // ---- Test 5: updateStatus - order not found ----
  it('should return 404 if order not found', async () => {
    Order.findByPk.mockResolvedValue(null);

    const req = { params: { id: 99 }, body: { status: 'Shipped' } };
    const res = mockResponse();

    await orderController.updateStatus(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Order not found' });
  });

});