import React from 'react';
import Link from 'next/link';


const Product = ({ product: { image, name, slug, price, wholesalePrice, wholesaleQty, bulkPrice, bulkQty } }) => {
  return (
    <div>
      <Link href={`/product/${slug.current}`}>
        <div className="product-card">
          <img 
            src={(image && image[0])}
            width={250}
            height={250}
            className="product-image"
          />
          <p className="product-name">{name}</p>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '5px', marginTop: '10px' }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{ margin: 0, fontWeight: 'bold', fontSize: '12px' }}>Price -</p>
              <p style={{ margin: 0, color: '#f02d34', fontWeight: 'bold' }}>RS:{price}</p>
            </div>
            {wholesalePrice > 0 && (
              <div style={{ textAlign: 'center', borderLeft: '1px solid #eee', paddingLeft: '5px' }}>
                <p style={{ margin: 0, fontWeight: 'bold', fontSize: '12px' }}>Wholesale - {wholesaleQty} |</p>
                <p style={{ margin: 0, color: '#f02d34', fontWeight: 'bold' }}>RS:{wholesalePrice}</p>
              </div>
            )}
            {bulkPrice > 0 && (
              <div style={{ textAlign: 'center', borderLeft: '1px solid #eee', paddingLeft: '5px' }}>
                <p style={{ margin: 0, fontWeight: 'bold', fontSize: '12px' }}>Bulksale - {bulkQty} |</p>
                <p style={{ margin: 0, color: '#f02d34', fontWeight: 'bold' }}>RS:{bulkPrice}</p>
              </div>
            )}
          </div>
        </div>
      </Link>
    </div>
  )
}

export default Product