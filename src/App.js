import React, { useState, useEffect } from 'react';

export default function GroceryApp() {
  const [products, setProducts] = useState([
    { id: 1, name: 'Apples', price: 3.99, stock: 50, category: 'Fruits' },
    { id: 2, name: 'Milk', price: 2.49, stock: 30, category: 'Dairy' },
    { id: 3, name: 'Bread', price: 1.99, stock: 25, category: 'Bakery' },
    { id: 4, name: 'Bananas', price: 1.29, stock: 60, category: 'Fruits' },
    { id: 5, name: 'Eggs', price: 4.99, stock: 40, category: 'Dairy' },
    { id: 6, name: 'Chicken', price: 7.99, stock: 15, category: 'Meat' },
  ]);

  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([
    { code: 'SAVE10', discount: 10, active: true },
    { code: 'FRESH20', discount: 20, active: true },
  ]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponInput, setCouponInput] = useState('');
  const [activeTab, setActiveTab] = useState('products');
  const [partners, setPartners] = useState([
    { id: 1, name: 'Quick Delivery', status: 'Available', rating: 4.5 },
    { id: 2, name: 'Fast Express', status: 'Busy', rating: 4.8 },
    { id: 3, name: 'Swift Couriers', status: 'Available', rating: 4.3 },
  ]);

  const addToCart = (product) => {
    if (product.stock === 0) return;
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => 
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    setProducts(products.map(p => 
      p.id === product.id ? { ...p, stock: p.stock - 1 } : p
    ));
  };

  const removeFromCart = (productId) => {
    const item = cart.find(i => i.id === productId);
    if (item.quantity === 1) {
      setCart(cart.filter(i => i.id !== productId));
    } else {
      setCart(cart.map(i => 
        i.id === productId ? { ...i, quantity: i.quantity - 1 } : i
      ));
    }
    setProducts(products.map(p => 
      p.id === productId ? { ...p, stock: p.stock + 1 } : p
    ));
  };

  const calculateTotal = () => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = appliedCoupon ? (subtotal * appliedCoupon.discount) / 100 : 0;
    return (subtotal - discount).toFixed(2);
  };

  const applyCoupon = () => {
    const coupon = coupons.find(c => c.code === couponInput.toUpperCase() && c.active);
    if (coupon) {
      setAppliedCoupon(coupon);
      setCouponInput('');
    } else {
      alert('Invalid or inactive coupon code');
    }
  };

  const placeOrder = () => {
    if (cart.length === 0) return;
    const availablePartner = partners.find(p => p.status === 'Available');
    const newOrder = {
      id: orders.length + 1,
      items: [...cart],
      total: calculateTotal(),
      status: 'Processing',
      partner: availablePartner ? availablePartner.name : 'Assigning...',
      timestamp: new Date().toLocaleString()
    };
    setOrders([newOrder, ...orders]);
    setCart([]);
    setAppliedCoupon(null);
    setActiveTab('orders');
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setProducts(prev => prev.map(p => ({
        ...p,
        stock: Math.max(0, p.stock + Math.floor(Math.random() * 3) - 1)
      })));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        .logo-spin:hover {
          animation: spin 1s ease-in-out;
        }
        .cart-pulse {
          animation: pulse 0.5s ease-in-out;
        }
      `}</style>
      <header style={styles.header}>
        <div style={styles.logoContainer}>
          <svg width="40" height="40" viewBox="0 0 40 40" style={styles.logo} className="logo-spin">
            <circle cx="20" cy="20" r="18" fill="#C1FF1C" />
            <path d="M20 8 L20 20 L28 24 L20 32 L12 24 L20 20 Z" fill="#007542" />
          </svg>
          <h1 style={styles.title}>FreshMart</h1>
        </div>
        <div style={styles.cartBadge} className="cart-pulse" key={cart.reduce((sum, item) => sum + item.quantity, 0)}>
          {cart.reduce((sum, item) => sum + item.quantity, 0)}
        </div>
      </header>

      <nav style={styles.nav}>
        {['products', 'cart', 'orders', 'coupons', 'partners'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              ...styles.navBtn,
              backgroundColor: activeTab === tab ? '#58BB43' : '#3AA346',
              boxShadow: activeTab === tab ? '0 0 15px rgba(193, 255, 28, 0.4)' : 'none'
            }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>

      <main style={styles.main}>
        {activeTab === 'products' && (
          <div style={styles.grid}>
            {products.map(product => (
              <div key={product.id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <h3 style={styles.productName}>{product.name}</h3>
                  <span style={styles.category}>{product.category}</span>
                </div>
                <div style={styles.cardBody}>
                  <p style={styles.price}>${product.price}</p>
                  <p style={{...styles.stock, color: product.stock < 20 ? '#FFD700' : '#C1FF1C'}}>
                    Stock: {product.stock}
                  </p>
                </div>
                <button
                  onClick={() => addToCart(product)}
                  disabled={product.stock === 0}
                  style={{
                    ...styles.btn,
                    opacity: product.stock === 0 ? 0.5 : 1,
                    cursor: product.stock === 0 ? 'not-allowed' : 'pointer'
                  }}
                >
                  {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'cart' && (
          <div style={styles.cartContainer}>
            {cart.length === 0 ? (
              <p style={styles.emptyMsg}>Your cart is empty</p>
            ) : (
              <>
                {cart.map(item => (
                  <div key={item.id} style={styles.cartItem}>
                    <div>
                      <h3 style={styles.cartItemName}>{item.name}</h3>
                      <p style={styles.cartItemPrice}>${item.price} x {item.quantity}</p>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} style={styles.removeBtn}>
                      Remove
                    </button>
                  </div>
                ))}
                <div style={styles.couponSection}>
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    style={styles.input}
                  />
                  <button onClick={applyCoupon} style={styles.btn}>Apply</button>
                </div>
                {appliedCoupon && (
                  <p style={styles.couponApplied}>
                    Coupon "{appliedCoupon.code}" applied: {appliedCoupon.discount}% off
                  </p>
                )}
                <div style={styles.total}>
                  <h2 style={styles.totalText}>Total: ${calculateTotal()}</h2>
                  <button onClick={placeOrder} style={styles.checkoutBtn}>
                    Place Order
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            {orders.length === 0 ? (
              <p style={styles.emptyMsg}>No orders yet</p>
            ) : (
              orders.map(order => (
                <div key={order.id} style={styles.orderCard}>
                  <div style={styles.orderHeader}>
                    <h3 style={styles.orderTitle}>Order #{order.id}</h3>
                    <span style={styles.orderStatus}>{order.status}</span>
                  </div>
                  <p style={styles.orderTime}>{order.timestamp}</p>
                  <p style={styles.orderPartner}>Delivery: {order.partner}</p>
                  <p style={styles.orderTotal}>Total: ${order.total}</p>
                  <div style={styles.orderItems}>
                    {order.items.map(item => (
                      <span key={item.id} style={styles.orderItem}>
                        {item.name} x{item.quantity}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'coupons' && (
          <div style={styles.grid}>
            {coupons.map((coupon, idx) => (
              <div key={idx} style={styles.couponCard}>
                <h3 style={styles.couponCode}>{coupon.code}</h3>
                <p style={styles.couponDiscount}>{coupon.discount}% OFF</p>
                <p style={{...styles.couponStatus, color: coupon.active ? '#C1FF1C' : '#FFD700'}}>
                  {coupon.active ? 'Active' : 'Inactive'}
                </p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'partners' && (
          <div style={styles.grid}>
            {partners.map(partner => (
              <div key={partner.id} style={styles.partnerCard}>
                <h3 style={styles.partnerName}>{partner.name}</h3>
                <p style={{...styles.partnerStatus, color: partner.status === 'Available' ? '#C1FF1C' : '#FFD700'}}>
                  {partner.status}
                </p>
                <p style={styles.partnerRating}>Rating: {partner.rating} ⭐</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#007542',
    color: '#FFFFFF',
    fontFamily: 'Arial, sans-serif',
  },
  header: {
    backgroundColor: '#1E8C45',
    padding: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
  },
  logo: {
    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
  },
  title: {
    margin: 0,
    fontSize: '32px',
    color: '#FFFFFF',
  },
  cartBadge: {
    backgroundColor: '#FFD700',
    color: '#007542',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: 'bold',
    boxShadow: '0 0 15px rgba(255, 215, 0, 0.5)',
  },
  nav: {
    display: 'flex',
    gap: '10px',
    padding: '20px',
    backgroundColor: '#3AA346',
    flexWrap: 'wrap',
  },
  navBtn: {
    padding: '10px 20px',
    border: 'none',
    borderRadius: '5px',
    color: 'white',
    cursor: 'pointer',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    flex: '1',
    minWidth: '100px',
  },
  main: {
    padding: '20px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '20px',
  },
  card: {
    backgroundColor: '#1E8C45',
    borderRadius: '10px',
    padding: '20px',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
    border: '2px solid transparent',
  },
  cardHeader: {
    marginBottom: '15px',
  },
  productName: {
    margin: '0 0 5px 0',
    color: '#FFFFFF',
  },
  category: {
    backgroundColor: '#58BB43',
    padding: '5px 10px',
    borderRadius: '5px',
    fontSize: '12px',
    color: 'white',
  },
  cardBody: {
    marginBottom: '15px',
  },
  price: {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: '5px 0',
    color: '#FFD700',
  },
  stock: {
    margin: '5px 0',
    fontWeight: 'bold',
  },
  btn: {
    width: '100%',
    padding: '10px',
    backgroundColor: '#78D23D',
    color: '#007542',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 8px rgba(120, 210, 61, 0.3)',
  },
  cartContainer: {
    maxWidth: '600px',
    margin: '0 auto',
  },
  emptyMsg: {
    textAlign: 'center',
    fontSize: '20px',
    marginTop: '50px',
    color: '#C1FF1C',
  },
  cartItem: {
    backgroundColor: '#1E8C45',
    padding: '15px',
    borderRadius: '10px',
    marginBottom: '10px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    border: '2px solid #3AA346',
  },
  cartItemName: {
    margin: '0 0 5px 0',
    color: '#FFFFFF',
  },
  cartItemPrice: {
    margin: 0,
    color: '#FFD700',
    fontWeight: 'bold',
  },
  removeBtn: {
    padding: '8px 15px',
    backgroundColor: '#58BB43',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  },
  couponSection: {
    display: 'flex',
    gap: '10px',
    marginTop: '20px',
  },
  input: {
    flex: 1,
    padding: '10px',
    borderRadius: '5px',
    border: '2px solid #3AA346',
    backgroundColor: '#1E8C45',
    color: '#FFFFFF',
    fontSize: '16px',
  },
  couponApplied: {
    marginTop: '10px',
    color: '#FFD700',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  total: {
    marginTop: '30px',
    textAlign: 'center',
  },
  totalText: {
    color: '#FFD700',
    fontSize: '28px',
  },
  checkoutBtn: {
    marginTop: '15px',
    padding: '15px 30px',
    backgroundColor: '#9BE931',
    color: '#007542',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '18px',
    fontWeight: 'bold',
    boxShadow: '0 4px 12px rgba(155, 233, 49, 0.4)',
    transition: 'all 0.3s ease',
  },
  orderCard: {
    backgroundColor: '#1E8C45',
    padding: '20px',
    borderRadius: '10px',
    marginBottom: '15px',
    border: '2px solid #3AA346',
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
  },
  orderTitle: {
    color: '#FFFFFF',
    margin: 0,
  },
  orderStatus: {
    backgroundColor: '#FFD700',
    padding: '5px 10px',
    borderRadius: '5px',
    color: '#007542',
    fontWeight: 'bold',
  },
  orderTime: {
    color: '#C1FF1C',
    margin: '5px 0',
  },
  orderPartner: {
    color: '#FFFFFF',
    margin: '5px 0',
  },
  orderTotal: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#FFD700',
    margin: '10px 0',
  },
  orderItems: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    marginTop: '10px',
  },
  orderItem: {
    backgroundColor: '#3AA346',
    padding: '5px 10px',
    borderRadius: '5px',
    fontSize: '14px',
    color: '#FFFFFF',
  },
  couponCard: {
    backgroundColor: '#1E8C45',
    padding: '20px',
    borderRadius: '10px',
    textAlign: 'center',
    border: '2px solid #58BB43',
  },
  couponCode: {
    color: '#FFFFFF',
    fontSize: '24px',
    margin: '0 0 10px 0',
  },
  couponDiscount: {
    color: '#FFD700',
    fontSize: '32px',
    fontWeight: 'bold',
    margin: '10px 0',
  },
  couponStatus: {
    fontSize: '16px',
    fontWeight: 'bold',
  },
  partnerCard: {
    backgroundColor: '#1E8C45',
    padding: '20px',
    borderRadius: '10px',
    textAlign: 'center',
    border: '2px solid #58BB43',
  },
  partnerName: {
    color: '#FFFFFF',
    margin: '0 0 10px 0',
  },
  partnerStatus: {
    fontSize: '18px',
    fontWeight: 'bold',
    margin: '10px 0',
  },
  partnerRating: {
    color: '#FFD700',
    fontSize: '16px',
    fontWeight: 'bold',
  },
};