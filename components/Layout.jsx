import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

import Navbar from './Navbar';
import Footer from './Footer';
import WhatsappButton from './WhatsappButton';

const Layout = ({ children }) => {
  const router = useRouter();
  const isAdmin = router.pathname.startsWith('/admin');

  return (
    <div className="layout">
      <Head>
        <title>Uddinsy Trader</title>
        <meta name="description" content="Uddinsy Trader - Premium Products in Pakistan" />
        <link rel="icon" href="/logo.png" />
      </Head>
      {!isAdmin && (
        <header>
          <Navbar />
        </header>
      )}
      <main className="main-container">
        {children}
      </main>
      {!isAdmin && <WhatsappButton />}
      <footer>
        <Footer />
      </footer>
    </div>
  )
}

export default Layout