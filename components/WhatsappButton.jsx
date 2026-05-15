import React, { useState, useEffect } from 'react';

const WhatsappButton = () => {
  const [whatsapp, setWhatsapp] = useState('');

  useEffect(() => {
    fetch('/api/payment-settings')
      .then(res => res.json())
      .then(data => {
        if (data.whatsapp) setWhatsapp(data.whatsapp);
      });
  }, []);

  if (!whatsapp) return null;

  // Build WhatsApp link — supports full number like 923001234567 or 03001234567
  const cleanNumber = whatsapp.replace(/\D/g, '');
  const waNumber = cleanNumber.startsWith('0') ? '92' + cleanNumber.slice(1) : cleanNumber;
  const waLink = `https://wa.me/${waNumber}?text=Hello%20Baby%20Care.pk%2C%20I%20need%20some%20help!`;

  return (
    <a
      href={waLink}
      target="_blank"
      rel="noopener noreferrer"
      title="Chat on WhatsApp"
      style={{
        position: 'fixed',
        bottom: '28px',
        right: '28px',
        zIndex: 9999,
        backgroundColor: '#25D366',
        borderRadius: '50%',
        width: '60px',
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 20px rgba(37,211,102,0.5)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        textDecoration: 'none',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'scale(1.15)';
        e.currentTarget.style.boxShadow = '0 6px 28px rgba(37,211,102,0.7)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(37,211,102,0.5)';
      }}
    >
      {/* WhatsApp SVG icon */}
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="34" height="34" fill="white">
        <path d="M16 0C7.163 0 0 7.163 0 16c0 2.822.736 5.476 2.027 7.782L0 32l8.454-2.016A15.93 15.93 0 0 0 16 32c8.837 0 16-7.163 16-16S24.837 0 16 0zm0 29.333a13.27 13.27 0 0 1-6.763-1.843l-.484-.287-5.016 1.196 1.22-4.897-.315-.503A13.267 13.267 0 0 1 2.667 16C2.667 8.636 8.636 2.667 16 2.667S29.333 8.636 29.333 16 23.364 29.333 16 29.333zm7.27-9.94c-.398-.199-2.355-1.162-2.72-1.295-.365-.133-.63-.199-.895.2-.266.397-1.03 1.294-1.262 1.56-.232.266-.464.299-.862.1-.398-.2-1.68-.619-3.2-1.975-1.183-1.055-1.98-2.358-2.213-2.756-.232-.398-.025-.614.175-.812.18-.179.398-.465.597-.697.2-.233.266-.4.4-.664.132-.265.066-.498-.034-.697-.1-.2-.895-2.157-1.228-2.953-.322-.773-.65-.668-.895-.68l-.762-.014c-.265 0-.696.1-1.061.498-.365.398-1.394 1.362-1.394 3.32s1.427 3.85 1.626 4.115c.2.265 2.808 4.285 6.803 6.01.951.41 1.693.655 2.271.838.954.303 1.822.26 2.509.158.765-.114 2.355-.962 2.688-1.892.333-.93.333-1.727.233-1.892-.1-.165-.365-.265-.763-.464z"/>
      </svg>
    </a>
  );
};

export default WhatsappButton;
