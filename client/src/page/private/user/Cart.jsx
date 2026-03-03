import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addressAPI, orderAPI } from '../../../utils/api';

export default function Cart({ cart, updateQty, removeFromCart, clearCart }) {
  const navigate      = useNavigate();
  const [showCheckout, setShowCheckout] = useState(false);
  const total = cart.reduce((s, i) => s + i.product.price * i.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className="page">
        <h1 className="page-title">My Cart</h1>
        <div className="empty-state">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
          <h3>Your cart is empty</h3>
          <p>Add some products to get started!</p>
          <button className="btn-primary" onClick={() => navigate('/user/products')}>Browse Products</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">My Cart</h1>
      <div className="cart-grid cart-grid-wrap">
        <div>
          {cart.map(i => (
            <div className="card cart-item" key={i.product.id}>
              <span className="emoji">{i.product.image}</span>
              <div className="item-info">
                <h3>{i.product.name}</h3>
                <p>{i.product.brand} · {i.product.volume}</p>
                <p className="item-price">₹{i.product.price}</p>
              </div>
              <div className="qty-controls">
                <button className="qty-btn" onClick={() => updateQty(i.product.id, i.quantity - 1)}>−</button>
                <span className="qty-val">{i.quantity}</span>
                <button className="qty-btn" onClick={() => updateQty(i.product.id, i.quantity + 1)}>+</button>
              </div>
              <span className="item-total">₹{i.product.price * i.quantity}</span>
              <button className="remove-btn" onClick={() => removeFromCart(i.product.id)}>🗑️</button>
            </div>
          ))}
        </div>

        <div className="card order-summary">
          <h2>Order Summary</h2>
          <div className="summary-row">
            <span className="summary-label">Subtotal ({cart.length} items)</span>
            <span>₹{total}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Delivery</span>
            <span className="summary-free">FREE</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>₹{total}</span>
          </div>
          <button className="btn-primary full btn-checkout" onClick={() => setShowCheckout(true)}>
            Proceed to Checkout
          </button>
        </div>
      </div>

      {showCheckout && (
        <CheckoutModal
          cart={cart}
          total={total}
          onClose={() => setShowCheckout(false)}
          onSuccess={() => { clearCart(); setShowCheckout(false); navigate('/user/dashboard'); }}
        />
      )}
    </div>
  );
}

function CheckoutModal({ cart, total, onClose, onSuccess }) {
  const [step, setStep]                   = useState(0);
  const [addresses, setAddresses]         = useState([]);
  const [selectedAddr, setSelectedAddr]   = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [loading, setLoading]             = useState(false);

  useState(() => {
    addressAPI.getAll().then(r => {
      setAddresses(r.data);
      const def = r.data.find(a => a.is_default);
      setSelectedAddr(def?.id || r.data[0]?.id);
    }).catch(() => {});
  });

  async function placeOrder() {
    setLoading(true);
    try {
      await orderAPI.place({
        address_id    : selectedAddr,
        payment_method: paymentMethod,
        items         : cart.map(i => ({ product_id: i.product.id, quantity: i.quantity, price: i.product.price })),
      });
      setStep(2);
    } catch {
      alert('Order failed. Please try again.');
    }
    setLoading(false);
  }

  return (
    <div className="modal-overlay" onClick={e => { if (e.target.classList.contains('modal-overlay')) onClose(); }}>
      <div className="modal">

        {step === 0 && (
          <>
            <h2>Delivery Address</h2>
            <div className="checkout-section">
              {addresses.map(a => (
                <div
                  key={a.id}
                  className={`checkout-option${selectedAddr === a.id ? ' selected' : ''}`}
                  onClick={() => setSelectedAddr(a.id)}
                >
                  <p className="opt-label">{a.label}</p>
                  <p className="opt-sub">{a.address}</p>
                </div>
              ))}
            </div>
            <button className="btn-primary full checkout-section" onClick={() => setStep(1)}>
              Continue to Payment
            </button>
          </>
        )}

        {step === 1 && (
          <>
            <h2>Payment Method</h2>
            <div className="checkout-section">
              {['UPI (GPay / PhonePe)', 'Credit / Debit Card', 'Cash on Delivery'].map((method, idx) => {
                const val = ['UPI', 'Card', 'COD'][idx];
                return (
                  <div
                    key={val}
                    className={`checkout-option${paymentMethod === val ? ' selected' : ''}`}
                    onClick={() => setPaymentMethod(val)}
                  >
                    <label>
                      <input type="radio" name="pay" readOnly checked={paymentMethod === val} />
                      <span className="checkout-pay-label">{method}</span>
                    </label>
                  </div>
                );
              })}
            </div>
            <div className="checkout-mini-summary">
              <div className="summary-row"><span>Subtotal</span><span>₹{total}</span></div>
              <div className="summary-row"><span>Delivery</span><span className="summary-free">FREE</span></div>
              <div className="summary-row total"><span>Total</span><span>₹{total}</span></div>
            </div>
            <button className="btn-primary full checkout-section" onClick={placeOrder} disabled={loading}>
              {loading ? 'Placing...' : `Place Order · ₹${total}`}
            </button>
          </>
        )}

        {step === 2 && (
          <div className="checkout-success">
            <div className="big-emoji">🎉</div>
            <h2>Order Placed!</h2>
            <p className="checkout-msg">Your order will be delivered in 30-45 minutes.</p>
            <button className="btn-primary btn-success-back" onClick={onSuccess}>
              Back to Dashboard
            </button>
          </div>
        )}

      </div>
    </div>
  );
}