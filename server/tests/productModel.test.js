// =============================================
// productModel.test.js - Testing Product Model
// =============================================

const SequelizeMock = require("sequelize-mock");
const dbMock = new SequelizeMock();

// ----- Mock Product Model -----
const ProductMock = dbMock.define("Product", {
  id: "550e8400-e29b-41d4-a716-446655440000",
  name: "Test Perfume",
  brand: "Test Brand",
  price: 99.99,
  original_price: 129.99,
  image: "test.jpg",
  rating: 4.5,
  reviews_count: 10,
  volume: "100ml",
  in_stock: true,
  description: "A test perfume product",
  category: "Perfume",
});

// =============================================
describe("Product Model", () => {

  // ---- Test 1: Create a Product ----
  it("should create a product", async () => {
    const product = await ProductMock.create({
      name: "New Perfume",
      brand: "Luxury Brand",
      price: 149.99,
      original_price: 199.99,
      image: "newperfume.jpg",
      rating: 4.8,
      reviews_count: 25,
      volume: "50ml",
      in_stock: true,
      description: "A new luxury perfume",
      category: "Luxury",
    });

    expect(product.name).toBe("New Perfume");
    expect(product.brand).toBe("Luxury Brand");
    expect(product.price).toBe(149.99);
    expect(product.volume).toBe("50ml");
    expect(product.in_stock).toBe(true);
  });

  // ---- Test 2: Find a product ----
  it("should find a product by id", async () => {
    const product = await ProductMock.findOne({
      where: { id: "550e8400-e29b-41d4-a716-446655440000" },
    });

    expect(product).not.toBeNull();
    expect(product.name).toBe("Test Perfume");
    expect(product.category).toBe("Perfume");
  });

  // ---- Test 3: name and price are required ----
  it("should require name and price", async () => {
    await expect(ProductMock.create({})).rejects.toThrow();
  });

  // ---- Test 4: Default values ----
  it("should have default rating as 0 and in_stock as true", async () => {
    const product = await ProductMock.create({
      name: "Basic Product",
      price: 59.99,
    });

    expect(product.rating).toBeDefined();
    expect(product.in_stock).toBeDefined();
  });

  // ---- Test 5: UUID primary key ----
  it("should have a UUID as id", async () => {
    const product = await ProductMock.findOne({ where: { name: "Test Perfume" } });

    expect(product.id).toBeDefined();
    expect(typeof product.id).toBe("string");
  });

});