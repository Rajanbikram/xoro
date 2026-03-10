// =============================================
// authController.test.js - Testing Auth Controller
// =============================================

// ── Mock Auth Model ────────────────────────────────────
jest.mock('../Model/authmodel.js', () => ({
  __esModule: true,
  default: {
    create  : jest.fn(),
    findOne : jest.fn(),
    findByPk: jest.fn(),
  },
}));

// ── Mock bcryptjs ──────────────────────────────────────
jest.mock('bcryptjs', () => ({
  hash   : jest.fn(),
  compare: jest.fn(),
}));

// ── Mock JWT Helper ────────────────────────────────────
jest.mock('../security/jwtHelper.js', () => ({
  generateToken: jest.fn().mockReturnValue('mock-jwt-token'),
}));

const authController        = require('../Controller/authcontroller');
const Auth                  = require('../Model/authmodel.js').default;
const bcrypt                = require('bcryptjs');

// ── Mock Response Helper ───────────────────────────────
const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json   = jest.fn().mockReturnValue(res);
  return res;
};

// =============================================
describe('Auth Controller', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ---- Test 1: register - success ----
  it('should register a new user successfully', async () => {
    Auth.findOne.mockResolvedValue(null); // email not exists
    bcrypt.hash.mockResolvedValue('hashedpassword123');

    const fakeUser = {
      id       : 'uuid-001',
      firstName: 'Ram',
      lastName : 'Sharma',
      email    : 'ram@example.com',
      role     : 'user',
    };
    Auth.create.mockResolvedValue(fakeUser);

    const req = {
      body: {
        firstName: 'Ram',
        lastName : 'Sharma',
        email    : 'ram@example.com',
        phone    : '9800000000',
        address  : 'Kathmandu',
        dob      : '1995-01-15',   // age > 21
        password : 'securepass',
        role     : 'user',
      },
    };
    const res = mockResponse();

    await authController.register(req, res);

    expect(Auth.findOne).toHaveBeenCalled();
    expect(Auth.create).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Account created successfully',
      token  : 'mock-jwt-token',
    }));
  });

  // ---- Test 2: register - age under 21 ----
  it('should return 400 if user is under 21', async () => {
    const req = {
      body: {
        firstName: 'Young',
        lastName : 'User',
        email    : 'young@example.com',
        phone    : '9800000001',
        address  : 'Pokhara',
        dob      : '2010-06-01',   // age < 21
        password : 'pass123',
      },
    };
    const res = mockResponse();

    await authController.register(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'You must be 21 or older to register.',
    });
  });

  // ---- Test 3: register - email already exists ----
  it('should return 409 if email already registered', async () => {
    Auth.findOne.mockResolvedValue({ id: 'uuid-002', email: 'ram@example.com' });

    const req = {
      body: {
        firstName: 'Ram',
        lastName : 'Sharma',
        email    : 'ram@example.com',
        phone    : '9800000000',
        address  : 'Kathmandu',
        dob      : '1995-01-15',
        password : 'securepass',
      },
    };
    const res = mockResponse();

    await authController.register(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ message: 'Email already registered.' });
  });

  // ---- Test 4: login - success ----
  it('should login user with valid credentials', async () => {
    const fakeUser = {
      id       : 'uuid-001',
      firstName: 'Ram',
      lastName : 'Sharma',
      email    : 'ram@example.com',
      password : 'hashedpassword123',
      role     : 'user',
    };

    Auth.findOne.mockResolvedValue(fakeUser);
    bcrypt.compare.mockResolvedValue(true);

    const req = {
      body: { email: 'ram@example.com', password: 'securepass' },
    };
    const res = mockResponse();

    await authController.login(req, res);

    expect(Auth.findOne).toHaveBeenCalled();
    expect(bcrypt.compare).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Login successful',
      token  : 'mock-jwt-token',
    }));
  });

  // ---- Test 5: login - user not found ----
  it('should return 401 if user not found', async () => {
    Auth.findOne.mockResolvedValue(null);

    const req = {
      body: { email: 'wrong@example.com', password: 'wrongpass' },
    };
    const res = mockResponse();

    await authController.login(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid email or password.' });
  });

  // ---- Test 6: login - wrong password ----
  it('should return 401 if password does not match', async () => {
    const fakeUser = {
      id      : 'uuid-001',
      email   : 'ram@example.com',
      password: 'hashedpassword123',
    };

    Auth.findOne.mockResolvedValue(fakeUser);
    bcrypt.compare.mockResolvedValue(false); // wrong password

    const req = {
      body: { email: 'ram@example.com', password: 'wrongpass' },
    };
    const res = mockResponse();

    await authController.login(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid email or password.' });
  });

  // ---- Test 7: getProfile - success ----
  it('should return user profile', async () => {
    const fakeUser = {
      id       : 'uuid-001',
      firstName: 'Ram',
      lastName : 'Sharma',
      email    : 'ram@example.com',
      role     : 'user',
    };

    Auth.findByPk.mockResolvedValue(fakeUser);

    const req = { user: { id: 'uuid-001' } };
    const res = mockResponse();

    await authController.getProfile(req, res);

    expect(Auth.findByPk).toHaveBeenCalledWith('uuid-001', expect.any(Object));
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(fakeUser);
  });

  // ---- Test 8: getProfile - user not found ----
  it('should return 404 if profile not found', async () => {
    Auth.findByPk.mockResolvedValue(null);

    const req = { user: { id: 'uuid-999' } };
    const res = mockResponse();

    await authController.getProfile(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
  });

});