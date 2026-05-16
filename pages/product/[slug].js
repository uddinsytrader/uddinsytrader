import React, { useState } from 'react';
import { AiOutlineMinus, AiOutlinePlus, AiFillStar, AiOutlineStar } from 'react-icons/ai';

import clientPromise from '../../lib/mongodb';
import { Product } from '../../components';
import { useStateContext } from '../../context/StateContext';
import { translations } from '../../lib/translations';

const ProductDetails = ({ product, products }) => {
  const { image, name, details, price, varieties } = product;
  const [index, setIndex] = useState(0);
  const [selectedVariety, setSelectedVariety] = useState(null);
  const { decQty, incQty, qty, onAdd, setShowCart, language } = useStateContext();
  const t = translations[language || 'en'];

  const getProductToAdd = () => {
    if (selectedVariety) {
      return { 
        ...product, 
        price: selectedVariety.price, 
        name: `${product.name} - ${selectedVariety.name}`, 
        _id: `${product._id}-${selectedVariety.name}`,
        image: selectedVariety.image ? [selectedVariety.image] : product.image,
        wholesalePrice: selectedVariety.wholesalePrice || product.wholesalePrice,
        wholesaleQty: selectedVariety.wholesaleQty || product.wholesaleQty,
        bulkPrice: selectedVariety.bulkPrice || product.bulkPrice,
        bulkQty: selectedVariety.bulkQty || product.bulkQty
      };
    }
    return product;
  };

  const handleBuyNow = () => {
    onAdd(getProductToAdd(), qty);

    setShowCart(true);
  }

  return (
    <div>
      <div className="product-detail-container">
        <div>
          <div className="image-container">
            <img src={selectedVariety && selectedVariety.image ? selectedVariety.image : (image && image[index])} className="product-detail-image" />
          </div>
          <div className="small-images-container">
            {(!selectedVariety || !selectedVariety.image) && image?.map((item, i) => (
              <img 
                key={i}
                src={(item)}
                className={i === index ? 'small-image selected-image' : 'small-image'}
                onMouseEnter={() => setIndex(i)}
              />
            ))}
          </div>
        </div>

        <div className="product-detail-desc">
          <h1>{name}</h1>
          <div className="reviews">
            <div>
              <AiFillStar />
              <AiFillStar />
              <AiFillStar />
              <AiFillStar />
              <AiOutlineStar />
            </div>
            <p>
              (20)
            </p>
          </div>
          <h4>Details: </h4>
          <p>{details}</p>
          
          <div style={{ display: 'flex', gap: '20px', margin: '20px 0', padding: '15px', background: '#f8f8f8', borderRadius: '10px' }}>
            <div>
              <p style={{ margin: 0, fontWeight: 'bold' }}>Retail Price</p>
              <p className="price" style={{ margin: 0 }}>RS:{selectedVariety ? selectedVariety.price : price}</p>
            </div>
            {((selectedVariety && selectedVariety.wholesalePrice > 0) || (!selectedVariety && product.wholesalePrice > 0)) && (
              <div style={{ borderLeft: '1px solid #ddd', paddingLeft: '20px' }}>
                <p style={{ margin: 0, fontWeight: 'bold' }}>Wholesale ({(selectedVariety?.wholesaleQty || product.wholesaleQty)}+)</p>
                <p className="price" style={{ margin: 0 }}>RS:{selectedVariety?.wholesalePrice || product.wholesalePrice}</p>
              </div>
            )}
            {((selectedVariety && selectedVariety.bulkPrice > 0) || (!selectedVariety && product.bulkPrice > 0)) && (
              <div style={{ borderLeft: '1px solid #ddd', paddingLeft: '20px' }}>
                <p style={{ margin: 0, fontWeight: 'bold' }}>Bulk ({(selectedVariety?.bulkQty || product.bulkQty)}+)</p>
                <p className="price" style={{ margin: 0 }}>RS:{selectedVariety?.bulkPrice || product.bulkPrice}</p>
              </div>
            )}
          </div>

          {varieties && varieties.length > 0 && (
            <div className="varieties-container" style={{ marginBottom: '20px' }}>
              <h4 style={{ marginBottom: '10px' }}>{t.selectVariety}</h4>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button 
                  onClick={() => setSelectedVariety(null)}
                  style={{ 
                    padding: '8px 15px', 
                    border: '1px solid #f02d34', 
                    borderRadius: '5px',
                    background: selectedVariety === null ? '#f02d34' : 'white',
                    color: selectedVariety === null ? 'white' : '#f02d34',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  {product.baseUnit || 'Standard'}
                </button>
                {varieties.map((v, i) => (
                  <button 
                    key={i}
                    onClick={() => setSelectedVariety(v)}
                    style={{ 
                      padding: '8px 15px', 
                      border: '1px solid #f02d34', 
                      borderRadius: '5px',
                      background: selectedVariety?.name === v.name ? '#f02d34' : 'white',
                      color: selectedVariety?.name === v.name ? 'white' : '#f02d34',
                      cursor: 'pointer',
                      fontWeight: 'bold'
                    }}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="quantity">
            <h3>Quantity:</h3>
            <p className="quantity-desc">
              <span className="minus" onClick={decQty}><AiOutlineMinus /></span>
              <span className="num">{qty}</span>
              <span className="plus" onClick={incQty}><AiOutlinePlus /></span>
            </p>
          </div>
          <div className="buttons">
            <button type="button" className="add-to-cart" onClick={() => onAdd(getProductToAdd(), qty)}>Add to Cart</button>
            <button type="button" className="buy-now" onClick={handleBuyNow}>Buy Now</button>
          </div>
        </div>
      </div>

      <div className="maylike-products-wrapper">
          <h2>You may also like</h2>
          <div className="marquee">
            <div className="maylike-products-container track">
              {products.map((item) => (
                <Product key={item._id} product={item} />
              ))}
            </div>
          </div>
      </div>
    </div>
  )
}

export const getServerSideProps = async ({ params: { slug }}) => {
  try {
    const client = await clientPromise;
    const db = client.db(process.env.DB_NAME || 'uddinsy_trader');

    const products = await db.collection('products').find({}).toArray();
    const product = await db.collection('products').findOne({ 'slug.current': slug });

    if (!product) {
      return {
        notFound: true,
      }
    }

    return {
      props: { 
        products: JSON.parse(JSON.stringify(products)), 
        product: JSON.parse(JSON.stringify(product)) 
      }
    }
  } catch (e) {
    console.error(e);
    return { notFound: true }
  }
}

export default ProductDetails