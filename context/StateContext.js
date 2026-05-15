import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

const Context = createContext();

export const StateContext = ({ children }) => {
  const [showCart, setShowCart] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [totalQuantities, setTotalQuantities] = useState(0);
  const [qty, setQty] = useState(1);
  const [language, setLanguage] = useState('en'); // 'en' or 'ur'
  const [searchQuery, setSearchQuery] = useState('');

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'ur' : 'en'));
  };

  const getPriceForQuantity = (product, quantity) => {
    if (product.bulkQty && quantity >= product.bulkQty && product.bulkPrice > 0) {
      return product.bulkPrice;
    }
    if (product.wholesaleQty && quantity >= product.wholesaleQty && product.wholesalePrice > 0) {
      return product.wholesalePrice;
    }
    return product.price;
  };

  const onAdd = (product, quantity) => {
    const checkProductInCart = cartItems.find((item) => item._id === product._id);
    const newQuantity = checkProductInCart ? checkProductInCart.quantity + quantity : quantity;
    const effectivePrice = getPriceForQuantity(product, newQuantity);

    setTotalQuantities((prevTotalQuantities) => prevTotalQuantities + quantity);
    
    if(checkProductInCart) {
      const updatedCartItems = cartItems.map((cartProduct) => {
        if(cartProduct._id === product._id) return {
          ...cartProduct,
          quantity: cartProduct.quantity + quantity
        }
        return cartProduct;
      })
      setCartItems(updatedCartItems);
    } else {
      product.quantity = quantity;
      setCartItems([...cartItems, { ...product }]);
    }

    // Recalculate Total Price
    setTimeout(() => {
      setCartItems(prevItems => {
        const total = prevItems.reduce((acc, item) => acc + (getPriceForQuantity(item, item.quantity) * item.quantity), 0);
        setTotalPrice(total);
        return prevItems;
      });
    }, 0);

    toast.success(`${quantity} ${product.name} added to the cart.`);
  } 

  const onRemove = (product) => {
    const foundProduct = cartItems.find((item) => item._id === product._id);
    const newCartItems = cartItems.filter((item) => item._id !== product._id);

    setTotalQuantities(prevTotalQuantities => prevTotalQuantities - foundProduct.quantity);
    setCartItems(newCartItems);
    
    const total = newCartItems.reduce((acc, item) => acc + (getPriceForQuantity(item, item.quantity) * item.quantity), 0);
    setTotalPrice(total);
  }

  const toggleCartItemQuanitity = (id, value) => {
    const foundProduct = cartItems.find((item) => item._id === id);
    const updatedItems = cartItems.map((item) => {
      if (item._id === id) {
        return { ...item, quantity: value === 'inc' ? item.quantity + 1 : (item.quantity > 1 ? item.quantity - 1 : 1) };
      }
      return item;
    });

    setCartItems(updatedItems);
    
    const total = updatedItems.reduce((acc, item) => acc + (getPriceForQuantity(item, item.quantity) * item.quantity), 0);
    const totalQty = updatedItems.reduce((acc, item) => acc + item.quantity, 0);
    
    setTotalPrice(total);
    setTotalQuantities(totalQty);
  }

  const incQty = () => {
    setQty((prevQty) => prevQty + 1);
  }

  const decQty = () => {
    setQty((prevQty) => {
      if(prevQty - 1 < 1) return 1;
     
      return prevQty - 1;
    });
  }

  return (
    <Context.Provider
      value={{
        showCart,
        setShowCart,
        cartItems,
        totalPrice,
        totalQuantities,
        qty,
        incQty,
        decQty,
        onAdd,
        toggleCartItemQuanitity,
        onRemove,
        setCartItems,
        setTotalPrice,
        setTotalQuantities,
        getPriceForQuantity,
        language,
        toggleLanguage,
        searchQuery,
        setSearchQuery
      }}
    >
      {children}
    </Context.Provider>
  )
}

export const useStateContext = () => useContext(Context);