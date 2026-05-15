import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import clientPromise from '../lib/mongodb';
import { Product, FooterBanner, HeroBanner } from '../components';
import { useStateContext } from '../context/StateContext';
import { translations } from '../lib/translations';

const Home = ({ products, bannerData, brands, subbrands = [] }) => {
  const router = useRouter();
  const [selectedBrandId, setSelectedBrandId] = useState(null);
  const [selectedSubBrandName, setSelectedSubBrandName] = useState(null);

  useEffect(() => {
    if (!router.isReady) return;
    setSelectedBrandId(router.query.brandId || null);
    setSelectedSubBrandName(router.query.sub || null);
  }, [router.isReady, router.query.brandId, router.query.sub]);

  const updateSelection = (brandId, subBrandName) => {
    setSelectedBrandId(brandId);
    setSelectedSubBrandName(subBrandName);
    
    const query = {};
    if (brandId) query.brandId = brandId;
    if (subBrandName) query.sub = subBrandName;
    
    router.push({ pathname: '/', query }, undefined, { shallow: true });
  };
  const { language } = useStateContext();
  const t = translations[language];

  let filteredProducts = selectedBrandId 
    ? products.filter(p => p.brandId === selectedBrandId)
    : [];

  if (selectedSubBrandName) {
    filteredProducts = filteredProducts.filter(p => p.subCategory === selectedSubBrandName);
  }

  const selectedBrand = brands.find(b => b._id === selectedBrandId);
  const brandSubBrands = subbrands.filter(sb => sb.brandId === selectedBrandId);

  return (
    <div>
      <HeroBanner heroBanner={bannerData.length && bannerData[0]} />

      {!selectedBrandId ? (
        <>
          <div className="products-heading">
            <h2>{language === 'en' ? 'SELECT BRAND' : 'برانڈ منتخب کریں'}</h2>
            <p>{language === 'en' ? 'Choose a brand to see its products' : 'مصنوعات دیکھنے کے لیے برانڈ کا انتخاب کریں'}</p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
            gap: '20px',
            padding: '40px',
            maxWidth: '1200px',
            margin: '0 auto'
          }}>
            {brands.map((brand) => (
              <div
                key={brand._id}
                onClick={() => updateSelection(brand._id, null)}
                style={{
                  border: '1px solid #eee',
                  borderRadius: '12px',
                  padding: '15px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: 'white',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
                  transition: 'transform 0.2s',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  height: '180px'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img
                    src={brand.image}
                    alt={brand.name}
                    style={{ maxWidth: '100px', maxHeight: '80px', objectFit: 'contain' }}
                  />
                </div>
                <h4 style={{ margin: '10px 0 0', color: '#333', fontSize: '14px', textTransform: 'uppercase' }}>{brand.name}</h4>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="products-heading">
            <button 
              onClick={() => {
                if (selectedSubBrandName) {
                  updateSelection(selectedBrandId, null);
                } else {
                  updateSelection(null, null);
                }
              }}
              style={{ 
                marginBottom: '20px', 
                padding: '10px 20px', 
                background: '#333', 
                color: 'white', 
                border: 'none', 
                borderRadius: '8px', 
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              {language === 'ur' ? '⬅ ' : ''}{selectedSubBrandName ? 'Back to Categories' : t.backToBrands}{language === 'en' ? ' ➡' : ''}
            </button>
            <h2>{selectedBrand?.name} {selectedSubBrandName ? `- ${selectedSubBrandName}` : (language === 'en' ? 'Categories' : 'کیٹیگریز')}</h2>
            <p>{language === 'en' ? 'Showing' : 'دکھا رہا ہے'} {selectedSubBrandName ? `${selectedSubBrandName} products from ${selectedBrand?.name}` : `all categories in ${selectedBrand?.name}`}</p>
          </div>

          <div style={{ padding: '0 20px', maxWidth: '1200px', margin: '0 auto' }}>
            {!selectedSubBrandName && brandSubBrands.length > 0 ? (
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
                gap: '20px', 
                marginBottom: '40px'
              }}>
                {brandSubBrands.map((sb) => (
                  <div 
                    key={sb._id} 
                    onClick={() => updateSelection(selectedBrandId, sb.name)}
                    className="brand-card"
                    style={{ 
                      border: '1px solid #eee', 
                      borderRadius: '16px', 
                      padding: '20px', 
                      textAlign: 'center', 
                      cursor: 'pointer',
                      background: 'white',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                      transition: 'transform 0.2s',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      height: '240px'
                    }}
                  >
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
                      <img 
                        src={sb.image} 
                        alt={sb.name} 
                        style={{ maxWidth: '100%', maxHeight: '140px', objectFit: 'contain', borderRadius: '8px' }} 
                      />
                    </div>
                    <h3 style={{ margin: '15px 0 0', color: '#00bbf0', fontSize: '18px', fontWeight: 'bold' }}>{sb.name}</h3>
                  </div>
                ))}
              </div>
            ) : null}

            {(!selectedSubBrandName && brandSubBrands.length === 0) || selectedSubBrandName ? (
              <div className="products-container" style={{ marginTop: '0' }}>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => <Product key={product._id} product={product} />)
                ) : (
                  <p style={{ textAlign: 'center', width: '100%' }}>{t.noProducts}</p>
                )}
              </div>
            ) : null}
          </div>
        </>
      )}

      <FooterBanner footerBanner={bannerData && bannerData.length > 1 ? bannerData[1] : (bannerData && bannerData[0])} />
    </div>
  );
};

export const getServerSideProps = async () => {
  try {
    const client = await clientPromise;
    const db = client.db(process.env.DB_NAME || 'uddinsy_trader');

    const products = await db.collection('products').find({}).toArray();
    const bannerData = await db.collection('banners').find({}).toArray();
    const brands = await db.collection('brands').find({}).toArray();
    const subbrands = await db.collection('subbrands').find({}).toArray();

    return {
      props: {
        products: JSON.parse(JSON.stringify(products)),
        bannerData: JSON.parse(JSON.stringify(bannerData)),
        brands: JSON.parse(JSON.stringify(brands)),
        subbrands: JSON.parse(JSON.stringify(subbrands))
      }
    }
  } catch (e) {
    console.error(e);
    return {
      props: { products: [], bannerData: [], brands: [], subbrands: [] }
    }
  }
}

export default Home;
