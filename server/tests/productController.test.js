// =============================================
// productController.test.js - Testing Product Controller
// =============================================

// ── Mock entire user index (stops associations error) ──
jest.mock('../Model/user/index.js', () => ({
  Product: {
    create   : jest.fn(),
    findAll  : jest.fn(),
    findByPk : jest.fn(),
    update   : jest.fn(),
    destroy  : jest.fn(),
  },
  Review: {},
}));

const productController  = require('../Controller/user/productController.js');
const { Product }        = require('../Model/user/index.js');

// ── Mock Response Helper ───────────────────────────────
const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json   = jest.fn().mockReturnValue(res);
  return res;
};

// =============================================
describe('Product Controller', () => {

  // ---- Test 1: getProducts - return all products ----
  it('should return all products', async () => {
    const fakeProducts = [
      { id: '123', name: 'Perfume A', brand: 'Brand X', price: 99.99,  category: 'Luxury'  },
      { id: '456', name: 'Perfume B', brand: 'Brand Y', price: 149.99, category: 'Classic' },
    ];

    Product.findAll.mockResolvedValue(fakeProducts);

    const req = { query: {} };
    const res = mockResponse();

    await productController.getProducts(req, res);

    expect(Product.findAll).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ products: fakeProducts });
  });

  // ---- Test 2: getProducts - filter by category ----
  it('should filter products by category', async () => {
    const fakeProducts = [
      { id: '123', name: 'Perfume A', category: 'Luxury' },
    ];

    Product.findAll.mockResolvedValue(fakeProducts);

    const req = { query: { category: 'Luxury' } };
    const res = mockResponse();

    await productController.getProducts(req, res);

    expect(Product.findAll).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ products: fakeProducts });
  });

  // ---- Test 3: getProducts - search by name ----
  it('should search products by name', async () => {
    const fakeProducts = [
      { id: '789', name: 'Rose Perfume', brand: 'BrandZ', price: 79.99 },
    ];

    Product.findAll.mockResolvedValue(fakeProducts);

    const req = { query: { search: 'Rose' } };
    const res = mockResponse();

    await productController.getProducts(req, res);

    expect(Product.findAll).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ products: fakeProducts });
  });

  // ---- Test 4: getProductById - success ----
  it('should return a product by id', async () => {
    const fakeProduct = {
      id   : '550e8400-e29b-41d4-a716-446655440000',
      name : 'Luxury Perfume',
      price: 199.99,
    };

    Product.findByPk.mockResolvedValue(fakeProduct);

    const req = { params: { id: '550e8400-e29b-41d4-a716-446655440000' } };
    const res = mockResponse();

    await productController.getProductById(req, res);

    expect(Product.findByPk).toHaveBeenCalledWith(
      '550e8400-e29b-41d4-a716-446655440000',
      expect.any(Object)
    );
    expect(res.json).toHaveBeenCalledWith(fakeProduct);
  });

  // ---- Test 5: getProductById - not found (404) ----
  it('should return 404 if product not found', async () => {
    Product.findByPk.mockResolvedValue(null);

    const req = { params: { id: 'non-existent-id' } };
    const res = mockResponse();

    await productController.getProductById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Product not found' });
  });

  // ---- Test 6: getProducts - handle server error ----
  it('should return 500 if getProducts fails', async () => {
    Product.findAll.mockRejectedValue(new Error('DB error'));

    const req = { query: {} };
    const res = mockResponse();

    await productController.getProducts(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: 'DB error' });
  });

});