import React from 'react';
import Link from 'next/link';
import { AiOutlineShopping } from 'react-icons/ai';
import { useRouter } from 'next/router';
import { Cart } from './';
import { useStateContext } from '../context/StateContext';
import { translations } from '../lib/translations';

const Navbar = () => {
  const { showCart, setShowCart, totalQuantities, language, toggleLanguage, searchQuery, setSearchQuery } = useStateContext();
  const t = translations[language];
  const router = useRouter();

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      router.push(`/search?q=${searchQuery}`);
    }
  };

  return (
    <div className="navbar-container" style={{ direction: language === 'ur' ? 'rtl' : 'ltr' }}>
      <p className="logo" style={{ color: '#f02d34', fontWeight: '900', fontSize: '20px' }}>
        <Link href="/">Uddinsy Trader</Link>
      </p>

      <div className="search-bar" style={{ flex: 1, margin: '0 20px', position: 'relative' }}>
        <input 
          type="text" 
          placeholder={t.searchPlaceholder} 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={handleSearch}
          style={{ 
            width: '100%', 
            padding: '8px 15px', 
            borderRadius: '20px', 
            border: '1px solid #ddd',
            outline: 'none',
            fontSize: '14px'
          }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        <button 
          onClick={toggleLanguage}
          style={{ 
            background: '#f02d34', 
            color: 'white', 
            border: 'none', 
            padding: '5px 12px', 
            borderRadius: '5px', 
            cursor: 'pointer',
            fontWeight: 'bold',
            fontSize: '12px'
          }}
        >
          {language === 'en' ? 'اردو' : 'English'}
        </button>

        <button type="button" className="cart-icon" style={{ color: '#333' }} onClick={() => setShowCart(true)}>
          <AiOutlineShopping />
          <span className="cart-item-qty" style={{ color: 'white' }}>{totalQuantities}</span>
        </button>
      </div>

      {showCart && <Cart />}
    </div>
  )
}

export default Navbar