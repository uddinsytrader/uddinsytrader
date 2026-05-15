import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { AiOutlineMinus, AiOutlinePlus, AiOutlineLeft, AiOutlineShopping } from 'react-icons/ai';
import { TiDeleteOutline } from 'react-icons/ti';
import toast from 'react-hot-toast';

import { useStateContext } from '../context/StateContext';

const Cart = () => {
  const cartRef = useRef();
  const { totalPrice, totalQuantities, cartItems, setShowCart, toggleCartItemQuanitity, onRemove, setCartItems, setTotalPrice, setTotalQuantities, getPriceForQuantity } = useStateContext();
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '', address: '' });
  const [paymentMethod, setPaymentMethod] = useState(''); // '' | 'cod' | 'online' | 'bank'
  const [onlineMethod, setOnlineMethod] = useState(''); // '' | 'jazzcash' | 'easypaisa'
  const [paymentSettings, setPaymentSettings] = useState({ jazzcash: '', easypaisa: '', bankName: '', bankAccount: '', bankTitle: '' });

  useEffect(() => {
    fetch('/api/payment-settings')
      .then(res => res.json())
      .then(data => setPaymentSettings(data));
  }, []);

  const handleCheckout = () => {
    setShowCheckoutForm(true);
    setPaymentMethod('');
    setOnlineMethod('');
  }

  const handleInputChange = (e) => {
    setCustomer({ ...customer, [e.target.name]: e.target.value });
  };

  const submitOrder = async (e) => {
    e.preventDefault();
    if (!customer.name || !customer.phone || !customer.address) {
      toast.error('Please fill all required fields');
      return;
    }
    if (!paymentMethod) {
      toast.error('Please select a payment method');
      return;
    }
    if (paymentMethod === 'online' && !onlineMethod) {
      toast.error('Please select JazzCash or EasyPaisa');
      return;
    }

    toast.loading('Placing Order...', { id: 'order' });

    const shipping = Number(paymentSettings.shippingRate) || 0;
    const finalTotal = totalPrice + shipping;

    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer,
        items: cartItems,
        totalAmount: finalTotal,
        paymentMethod: paymentMethod === 'cod' ? 'Cash on Delivery' : `Online - ${onlineMethod === 'jazzcash' ? 'JazzCash' : 'EasyPaisa'}`
      }),
    });

    if (response.ok) {
      toast.success('Order placed successfully!', { id: 'order' });
      setCartItems([]);
      setTotalPrice(0);
      setTotalQuantities(0);
      setShowCheckoutForm(false);
      setTimeout(() => setShowCart(false), 2000);
    } else {
      const data = await response.json().catch(() => ({}));
      toast.error(`Failed to place order: ${data.message || 'Server Error'}`, { id: 'order', duration: 5000 });
    }
  }

  const selectedNumber = onlineMethod === 'jazzcash' ? paymentSettings.jazzcash : onlineMethod === 'easypaisa' ? paymentSettings.easypaisa : '';

  return (
    <div className="cart-wrapper" ref={cartRef}>
      <div className="cart-container">
        <button
        type="button"
        className="cart-heading"
        onClick={() => setShowCart(false)}>
          <AiOutlineLeft />
          <span className="heading">Your Cart</span>
          <span className="cart-num-items">({totalQuantities} items)</span>
        </button>

        {cartItems.length < 1 && (
          <div className="empty-cart">
            <AiOutlineShopping size={150} />
            <h3>Your shopping bag is empty</h3>
            <Link href="/">
              <button
                type="button"
                onClick={() => setShowCart(false)}
                className="btn"
              >
                Continue Shopping
              </button>
            </Link>
          </div>
        )}

        <div className="product-container">
          {!showCheckoutForm ? (
            cartItems.length >= 1 && cartItems.map((item) => (
              <div className="product" key={item._id}>
                <img src={(item?.image[0])} className="cart-product-image" />
                <div className="item-desc">
                  <div className="flex top">
                    <h5>{item.name}</h5>
                    <h4>PKR {getPriceForQuantity(item, item.quantity)}</h4>
                  </div>
                  {getPriceForQuantity(item, item.quantity) < item.price && (
                    <p style={{ color: '#f02d34', fontSize: '12px', fontWeight: 'bold', marginTop: '-5px', marginBottom: '5px' }}>
                      {item.quantity >= item.bulkQty ? '✨ Bulk Price Applied!' : '✨ Wholesale Price Applied!'}
                    </p>
                  )}
                  <div className="flex bottom">
                    <div>
                    <p className="quantity-desc">
                      <span className="minus" onClick={() => toggleCartItemQuanitity(item._id, 'dec') }>
                      <AiOutlineMinus />
                      </span>
                      <span className="num" onClick="">{item.quantity}</span>
                      <span className="plus" onClick={() => toggleCartItemQuanitity(item._id, 'inc') }><AiOutlinePlus /></span>
                    </p>
                    </div>
                    <button
                      type="button"
                      className="remove-item"
                      onClick={() => onRemove(item)}
                    >
                      <TiDeleteOutline />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="checkout-form-container" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <h3 style={{ textAlign: 'center' }}>Delivery Details</h3>
              <input type="text" name="name" placeholder="Full Name*" value={customer.name} onChange={handleInputChange} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} required />
              <input type="email" name="email" placeholder="Email" value={customer.email} onChange={handleInputChange} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />
              <input type="text" name="phone" placeholder="Phone Number*" value={customer.phone} onChange={handleInputChange} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} required />
              <textarea name="address" placeholder="Delivery Address*" value={customer.address} onChange={handleInputChange} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc', minHeight: '80px' }} required />

              {/* Payment Method Selection */}
              <h4 style={{ marginBottom: '5px', marginTop: '5px' }}>Payment Method</h4>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button 
                  type="button" 
                  onClick={() => { setPaymentMethod('cod'); setOnlineMethod(''); }}
                  style={{ 
                    flex: 1, minWidth: '120px', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px',
                    border: paymentMethod === 'cod' ? '2px solid #f02d34' : '2px solid #ccc',
                    background: paymentMethod === 'cod' ? '#fff0f0' : 'white',
                    color: paymentMethod === 'cod' ? '#f02d34' : '#333'
                  }}
                >
                  💵 Cash on Delivery
                </button>
                <button 
                  type="button" 
                  onClick={() => { setPaymentMethod('online'); }}
                  style={{ 
                    flex: 1, minWidth: '120px', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px',
                    border: paymentMethod === 'online' ? '2px solid #f02d34' : '2px solid #ccc',
                    background: paymentMethod === 'online' ? '#fff0f0' : 'white',
                    color: paymentMethod === 'online' ? '#f02d34' : '#333'
                  }}
                >
                  📱 Online Payment
                </button>
                <button 
                  type="button" 
                  onClick={() => { setPaymentMethod('bank'); setOnlineMethod(''); }}
                  style={{ 
                    flex: 1, minWidth: '120px', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px',
                    border: paymentMethod === 'bank' ? '2px solid #f02d34' : '2px solid #ccc',
                    background: paymentMethod === 'bank' ? '#fff0f0' : 'white',
                    color: paymentMethod === 'bank' ? '#f02d34' : '#333'
                  }}
                >
                  🏦 Bank Transfer
                </button>
              </div>

              {/* Online Sub-options */}
              {paymentMethod === 'online' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '5px' }}>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setOnlineMethod('jazzcash')}
                      style={{
                        flex: 1, padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold',
                        border: onlineMethod === 'jazzcash' ? '2px solid #cc1f1f' : '2px solid #ccc',
                        background: onlineMethod === 'jazzcash' ? '#cc1f1f' : 'white',
                        color: onlineMethod === 'jazzcash' ? 'white' : '#333'
                      }}
                    >
                      🔴 JazzCash
                    </button>
                    <button
                      type="button"
                      onClick={() => setOnlineMethod('easypaisa')}
                      style={{
                        flex: 1, padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold',
                        border: onlineMethod === 'easypaisa' ? '2px solid #1a8a3a' : '2px solid #ccc',
                        background: onlineMethod === 'easypaisa' ? '#1a8a3a' : 'white',
                        color: onlineMethod === 'easypaisa' ? 'white' : '#333'
                      }}
                    >
                      🟢 EasyPaisa
                    </button>
                  </div>

                  {onlineMethod && (
                    <div style={{ background: '#f9f9f9', border: '1px solid #eee', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                      <p style={{ fontWeight: 'bold', marginBottom: '4px', color: '#333' }}>
                        Send payment to {onlineMethod === 'jazzcash' ? 'JazzCash' : 'EasyPaisa'}:
                      </p>
                      <p style={{ fontSize: '22px', fontWeight: '900', color: onlineMethod === 'jazzcash' ? '#cc1f1f' : '#1a8a3a', letterSpacing: '2px' }}>
                        {selectedNumber || 'Number not set by admin'}
                      </p>
                      <p style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                        After payment, share your transaction screenshot via WhatsApp.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Bank Transfer Info */}
              {paymentMethod === 'bank' && (
                <div style={{ background: '#f0f4ff', border: '1px solid #c0d0ff', borderRadius: '8px', padding: '15px', marginTop: '5px' }}>
                  <p style={{ fontWeight: 'bold', color: '#333', marginBottom: '8px', fontSize: '15px' }}>🏦 Bank Transfer Details:</p>
                  <p style={{ margin: '4px 0', color: '#555' }}><strong>Bank:</strong> {paymentSettings.bankName || 'Not set by admin'}</p>
                  <p style={{ margin: '4px 0', color: '#555' }}><strong>Account Title:</strong> {paymentSettings.bankTitle || 'Not set by admin'}</p>
                  <p style={{ margin: '4px 0', color: '#1a5fb4', fontWeight: '800', fontSize: '18px', letterSpacing: '1px' }}><strong>Account #:</strong> {paymentSettings.bankAccount || 'Not set by admin'}</p>
                  <p style={{ fontSize: '12px', color: '#888', marginTop: '8px' }}>After transfer, share your receipt screenshot via WhatsApp.</p>
                </div>
              )}

              <button type="button" onClick={() => setShowCheckoutForm(false)} style={{ background: 'transparent', border: 'none', color: '#f02d34', cursor: 'pointer', textAlign: 'right', fontWeight: 'bold' }}>&larr; Back to Cart</button>
            </div>
          )}
        </div>
        {cartItems.length >= 1 && (
          <div className="cart-bottom">
            <div className="total">
              <h3 style={{ fontSize: '18px', fontWeight: 'normal' }}>Subtotal:</h3>
              <h3 style={{ fontSize: '18px', fontWeight: 'normal' }}>PKR {totalPrice}</h3>
            </div>
            {(Number(paymentSettings?.shippingRate) > 0) && (
              <div className="total" style={{ marginTop: '5px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 'normal', color: '#555' }}>Delivery Charges:</h3>
                <h3 style={{ fontSize: '16px', fontWeight: 'normal', color: '#555' }}>PKR {paymentSettings.shippingRate}</h3>
              </div>
            )}
            <div className="total" style={{ marginTop: '10px', borderTop: '1px solid #ccc', paddingTop: '10px' }}>
              <h3 style={{ fontSize: '22px' }}>Total Amount:</h3>
              <h3 style={{ fontSize: '22px', color: '#f02d34' }}>PKR {totalPrice + (Number(paymentSettings?.shippingRate) || 0)}</h3>
            </div>
            <div className="btn-container">
              {showCheckoutForm ? (
                <button type="button" className="btn" onClick={submitOrder}>
                  {paymentMethod === 'cod' ? 'Place Order (COD)' : paymentMethod === 'online' ? 'Confirm Order' : 'Place Order'}
                </button>
              ) : (
                <button type="button" className="btn" onClick={handleCheckout}>
                  Proceed to Checkout
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Cart