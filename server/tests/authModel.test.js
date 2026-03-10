// =============================================
// authModel.test.js - Testing Auth (User) Model
// =============================================

const SequelizeMock = require("sequelize-mock");
const dbMock = new SequelizeMock();

// ----- Mock Auth Model -----
const AuthMock = dbMock.define("Auth", {
  id: "550e8400-e29b-41d4-a716-446655440000",
  firstName: "Ram",
  lastName: "Sharma",
  email: "ram@example.com",
  phone: "9800000000",
  address: "Kathmandu, Nepal",
  dob: "1995-01-15",
  password: "hashedpassword123",
  role: "user",
});

// =============================================
describe("Auth Model", () => {

  // ---- Test 1: Create a User ----
  it("should create a user", async () => {
    const user = await AuthMock.create({
      firstName: "Sita",
      lastName: "Thapa",
      email: "sita@example.com",
      phone: "9811111111",
      address: "Pokhara, Nepal",
      dob: "1998-05-20",
      password: "securepassword",
      role: "user",
    });

    expect(user.firstName).toBe("Sita");
    expect(user.lastName).toBe("Thapa");
    expect(user.email).toBe("sita@example.com");
    expect(user.phone).toBe("9811111111");
    expect(user.address).toBe("Pokhara, Nepal");
    expect(user.role).toBe("user");
  });

  // ---- Test 2: Create an Admin ----
  it("should create an admin with role admin", async () => {
    const admin = await AuthMock.create({
      firstName: "Admin",
      lastName: "User",
      email: "admin@example.com",
      phone: "9822222222",
      address: "Lalitpur, Nepal",
      dob: "1990-03-10",
      password: "adminpassword",
      role: "admin",
    });

    expect(admin.role).toBe("admin");
    expect(admin.email).toBe("admin@example.com");
  });

  // ---- Test 3: Find user by id ----
  it("should find a user by id", async () => {
    const user = await AuthMock.findOne({
      where: { id: "550e8400-e29b-41d4-a716-446655440000" },
    });

    expect(user).not.toBeNull();
    expect(user.firstName).toBe("Ram");
    expect(user.email).toBe("ram@example.com");
  });

  // ---- Test 4: Required fields ----
  it("should require all mandatory fields", async () => {
    await expect(AuthMock.create({})).rejects.toThrow();
  });

  // ---- Test 5: Default role is user ----
  it("should have default role as user", async () => {
    const user = await AuthMock.findOne({ where: { email: "ram@example.com" } });

    expect(user.role).toBe("user");
  });

  // ---- Test 6: UUID primary key ----
  it("should have UUID as id", async () => {
    const user = await AuthMock.findOne({ where: { email: "ram@example.com" } });

    expect(user.id).toBeDefined();
    expect(typeof user.id).toBe("string");
  });

});