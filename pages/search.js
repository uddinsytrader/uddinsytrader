import React from 'react';
import { useRouter } from 'next/router';
import clientPromise from '../lib/mongodb';
import { Product } from '../components';
import { useStateContext } from '../context/StateContext';
import { translations } from '../lib/translations';

const SearchResults = ({ products }) => {
  const router = useRouter();
  const { q } = router.query;
  const { language } = useStateContext();
  const t = translations[language];

  const searchResults = q
    ? products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
    : [];

  return (
    <div className="main-container" style={{ direction: language === 'ur' ? 'rtl' : 'ltr', padding: '20px' }}>
      <div className="products-heading">
        <h2>{language === 'en' ? 'Search Results' : 'تلاش کے نتائج'}</h2>
        <p>{q ? `"${q}"` : ''} - {searchResults.length} {language === 'en' ? 'products found' : 'مصنوعات ملیں'}</p>
      </div>

      <div className="products-container">
        {searchResults.length > 0 ? (
          searchResults.map((product) => <Product key={product._id} product={product} />)
        ) : (
          <p>{t.noProducts}</p>
        )}
      </div>
    </div>
  );
};

export const getServerSideProps = async () => {
  try {
    const client = await clientPromise;
    const db = client.db(process.env.DB_NAME || 'uddinsy_trader');
    const products = await db.collection('products').find({}).toArray();

    return {
      props: {
        products: JSON.parse(JSON.stringify(products)),
      },
    };
  } catch (e) {
    console.error(e);
    return {
      props: { products: [] },
    };
  }
};

export default SearchResults;
