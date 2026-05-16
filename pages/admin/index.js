import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

const AdminPanel = () => {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [banners, setBanners] = useState([
    { smallText: '', midText: 'Summer Sale', largeText1: '', largeText2: '', image: '', buttonText: '', desc: '' },
    { smallText: '', midText: 'Winter Sale', largeText1: '', largeText2: '', image: '', buttonText: '', desc: '' }
  ]);
  const [form, setForm] = useState({ name: '', price: '', details: '', image: '', brandId: '', wholesalePrice: '', wholesaleQty: '', bulkPrice: '', bulkQty: '', varieties: [] });
  const [editingId, setEditingId] = useState(null);
  const [activeTab, setActiveTab] = useState('products');
  const [paymentSettings, setPaymentSettings] = useState({ jazzcash: '', easypaisa: '', bankName: '', bankAccount: '', bankTitle: '', whatsapp: '' });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [adminForm, setAdminForm] = useState({ newUsername: '', newPassword: '', currentPassword: '' });
  const [brands, setBrands] = useState([]);
  const [brandForm, setBrandForm] = useState({ name: '', image: '' });
  const [editingBrandId, setEditingBrandId] = useState(null);

  const [subBrands, setSubBrands] = useState([]);
  const [subBrandForm, setSubBrandForm] = useState({ name: '', image: '', brandId: '' });
  const [editingSubBrandId, setEditingSubBrandId] = useState(null);

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => setProducts(data.products || []));

    fetch('/api/orders')
      .then(res => res.json())
      .then(data => setOrders(data || []));

    fetch('/api/banner')
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          setBanners(data.length === 1 ? [data[0], data[0]] : data);
        }
      });

    fetch('/api/payment-settings')
      .then(res => res.json())
      .then(data => setPaymentSettings(data));

    fetch('/api/brands')
      .then(res => res.json())
      .then(data => setBrands(data.brands || []));

    fetch('/api/subbrands')
      .then(res => res.json())
      .then(data => setSubBrands(data.subbrands || []));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleVarietyChange = (index, field, value) => {
    const newVarieties = [...(form.varieties || [])];
    newVarieties[index][field] = value;
    setForm({ ...form, varieties: newVarieties });
  };

  const addVariety = () => {
    setForm({ ...form, varieties: [...(form.varieties || []), { name: '', price: '', image: '' }] });
  };

  const removeVariety = (index) => {
    const newVarieties = [...(form.varieties || [])];
    newVarieties.splice(index, 1);
    setForm({ ...form, varieties: newVarieties });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (editingId) {
      const updatedProduct = {
        _id: editingId,
        name: form.name,
        price: parseFloat(form.price),
        details: form.details,
        image: [form.image],
        brandId: form.brandId || '',
        subCategory: form.subCategory || '',
        wholesalePrice: parseFloat(form.wholesalePrice) || 0,
        wholesaleQty: parseInt(form.wholesaleQty) || 0,
        bulkPrice: parseFloat(form.bulkPrice) || 0,
        bulkQty: parseInt(form.bulkQty) || 0,
        baseUnit: form.baseUnit || '',
        varieties: (form.varieties || []).map(v => ({
          name: v.name,
          price: parseFloat(v.price) || 0,
          image: v.image || '',
          wholesalePrice: parseFloat(v.wholesalePrice) || 0,
          wholesaleQty: parseInt(v.wholesaleQty) || 0,
          bulkPrice: parseFloat(v.bulkPrice) || 0,
          bulkQty: parseInt(v.bulkQty) || 0
        }))
      };

      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updatedProduct })
      });

      if (res.ok) {
        const added = await res.json();
        setProducts(products.map(p => (p._id === editingId ? added : p)));
        setForm({ name: '', price: '', details: '', image: '', brandId: '', subCategory: '', wholesalePrice: '', wholesaleQty: '', bulkPrice: '', bulkQty: '', varieties: [] });
        setEditingId(null);
        alert('Product updated successfully!');
      }
    } else {
      const newProduct = {
        name: form.name,
        price: parseFloat(form.price),
        details: form.details,
        image: [form.image],
        brandId: form.brandId || '',
        subCategory: form.subCategory || '',
        wholesalePrice: parseFloat(form.wholesalePrice) || 0,
        wholesaleQty: parseInt(form.wholesaleQty) || 0,
        bulkPrice: parseFloat(form.bulkPrice) || 0,
        bulkQty: parseInt(form.bulkQty) || 0,
        varieties: (form.varieties || []).map(v => ({
          name: v.name,
          price: parseFloat(v.price) || 0,
          image: v.image || '',
          wholesalePrice: parseFloat(v.wholesalePrice) || 0,
          wholesaleQty: parseInt(v.wholesaleQty) || 0,
          bulkPrice: parseFloat(v.bulkPrice) || 0,
          bulkQty: parseInt(v.bulkQty) || 0
        }))
      };

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newProduct })
      });

      if (res.ok) {
        const added = await res.json();
        setProducts([...products, added]);
        setForm({ name: '', price: '', details: '', image: '', brandId: '', subCategory: '', wholesalePrice: '', wholesaleQty: '', bulkPrice: '', bulkQty: '', varieties: [] });
        alert('Product saved locally!');
      }
    }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    const res = await fetch('/api/products', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });

    if (res.ok) {
      setProducts(products.filter(p => p._id !== id));
      alert('Product deleted!');
    } else {
      alert('Failed to delete product.');
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      price: product.price,
      details: product.details,
      image: product.image[0],
      brandId: product.brandId || '',
      subCategory: product.subCategory || '',
      wholesalePrice: product.wholesalePrice || '',
      wholesaleQty: product.wholesaleQty || '',
      bulkPrice: product.bulkPrice || '',
      bulkQty: product.bulkQty || '',
      baseUnit: product.baseUnit || '',
      varieties: product.varieties || []
    });
    window.scrollTo(0, 0);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ name: '', price: '', details: '', image: '', brandId: '', subCategory: '', wholesalePrice: '', wholesaleQty: '', bulkPrice: '', bulkQty: '', baseUnit: '', varieties: [] });
  };

  const handleOrderStatus = async (id, newStatus) => {
    const res = await fetch('/api/orders', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: newStatus })
    });

    if (res.ok) {
      setOrders(orders.map(o => (o._id === id ? { ...o, status: newStatus } : o)));
    } else {
      alert('Failed to update status');
    }
  };

  const handleDeleteOrder = async (id) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    const res = await fetch('/api/orders', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if (res.ok) {
      setOrders(orders.filter(o => o._id !== id));
    } else {
      alert('Failed to delete order');
    }
  };

  const handleBannerSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/banner', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ updatedBannerArray: banners })
    });
    if (res.ok) {
      alert('Banners updated successfully!');
    } else {
      alert('Failed to update banners');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin-logout');
    router.push('/admin/login');
  };

  const handlePaymentSettingsSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/payment-settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentSettings)
    });
    if (res.ok) {
      alert('Payment settings saved successfully!');
    } else {
      alert('Failed to save payment settings');
    }
  };

  const handleAdminCredentialsSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin-credentials', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(adminForm)
    });
    if (res.ok) {
      alert('Credentials updated successfully! Please login again with new details.');
      handleLogout();
    } else {
      const data = await res.json();
      alert(data.error || 'Failed to update credentials');
    }
  };
  const handleBrandSubmit = async (e) => {
    e.preventDefault();
    if (editingBrandId) {
      const res = await fetch('/api/brands', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updatedBrand: { ...brandForm, _id: editingBrandId } })
      });
      if (res.ok) {
        const updated = await res.json();
        setBrands(brands.map(b => b._id === editingBrandId ? updated : b));
        setBrandForm({ name: '', image: '' });
        setEditingBrandId(null);
        alert('Brand updated successfully!');
      }
    } else {
      const res = await fetch('/api/brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newBrand: brandForm })
      });
      if (res.ok) {
        const added = await res.json();
        setBrands([...brands, added]);
        setBrandForm({ name: '', image: '' });
        alert('Brand added successfully!');
      }
    }
  };

  const handleBrandEdit = (brand) => {
    setEditingBrandId(brand._id);
    setBrandForm({ name: brand.name, image: brand.image });
    window.scrollTo(0, 0);
  };

  const cancelBrandEdit = () => {
    setEditingBrandId(null);
    setBrandForm({ name: '', image: '' });
  };

  const handleSubBrandSubmit = async (e) => {
    e.preventDefault();
    if (editingSubBrandId) {
      const res = await fetch('/api/subbrands', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updatedSubBrand: { ...subBrandForm, _id: editingSubBrandId } })
      });
      if (res.ok) {
        const updated = await res.json();
        setSubBrands(subBrands.map(b => b._id === editingSubBrandId ? updated : b));
        setEditingSubBrandId(null);
        setSubBrandForm({ name: '', image: '', brandId: '' });
        alert('Sub Brand updated!');
      }
    } else {
      const res = await fetch('/api/subbrands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newSubBrand: subBrandForm })
      });
      if (res.ok) {
        const added = await res.json();
        setSubBrands([...subBrands, added]);
        setSubBrandForm({ name: '', image: '', brandId: '' });
        alert('Sub Brand saved!');
      }
    }
  };

  const handleSubBrandDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this sub brand?')) return;
    const res = await fetch('/api/subbrands', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if (res.ok) {
      setSubBrands(subBrands.filter(b => b._id !== id));
      alert('Sub Brand deleted!');
    }
  };

  const handleSubBrandEdit = (subBrand) => {
    setEditingSubBrandId(subBrand._id);
    setSubBrandForm({ name: subBrand.name, image: subBrand.image, brandId: subBrand.brandId });
    window.scrollTo(0, 0);
  };

  const cancelSubBrandEdit = () => {
    setEditingSubBrandId(null);
    setSubBrandForm({ name: '', image: '', brandId: '' });
  };

  const handleBrandDelete = async (id) => {
    if (!window.confirm('Are you sure? This will not delete products in this brand but they will lose their brand association.')) return;
    const res = await fetch('/api/brands', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if (res.ok) {
      setBrands(brands.filter(b => b._id !== id));
      alert('Brand deleted!');
    }
  };

  const SidebarItem = ({ id, label, icon }) => (
    <button
      onClick={() => setActiveTab(id)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 20px',
        width: '100%',
        textAlign: 'left',
        cursor: 'pointer',
        background: activeTab === id ? '#f02d34' : 'transparent',
        color: activeTab === id ? 'white' : '#333',
        border: 'none',
        borderRadius: '8px',
        marginBottom: '5px',
        fontWeight: 'bold',
        fontSize: '15px'
      }}
    >
      <span>{icon}</span> {label}
    </button>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f4f4f4' }}>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        style={{
          position: 'fixed',
          top: '20px',
          left: '20px',
          zIndex: 1001,
          padding: '10px',
          background: '#f02d34',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}
      >
        <div style={{ width: '20px', height: '2px', background: 'white' }}></div>
        <div style={{ width: '20px', height: '2px', background: 'white' }}></div>
        <div style={{ width: '20px', height: '2px', background: 'white' }}></div>
      </button>

      {/* Sidebar */}
      <div style={{
        width: isSidebarOpen ? '280px' : '0',
        overflow: 'hidden',
        transition: 'width 0.3s ease',
        background: 'white',
        boxShadow: '2px 0 10px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1000,
        position: 'sticky',
        top: 0,
        height: '100vh'
      }}>
        <div style={{ padding: '30px 20px', borderBottom: '1px solid #eee' }}>
          <h2 style={{ color: '#f02d34', margin: 0, fontSize: '20px' }}>🏪 Uddinsy Trader Admin</h2>
        </div>

        <div style={{ padding: '20px', flex: 1 }}>
          <SidebarItem id="products" label="Manage Products" icon="📦" />
          <SidebarItem id="brands" label="Manage Brands" icon="🏷️" />
          <SidebarItem id="subbrands" label="Manage Sub Brands" icon="🔖" />
          <SidebarItem id="orders" label="Received Orders" icon="📋" />
          <SidebarItem id="banner" label="Manage Banner" icon="🎨" />
          <SidebarItem id="payment" label="Payment Settings" icon="💸" />
          <SidebarItem id="settings" label="Admin Settings" icon="⚙️" />
        </div>

        <div style={{ padding: '20px', borderTop: '1px solid #eee' }}>
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '12px',
              background: '#333',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            🚨 Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '60px 40px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
          <h1 style={{ margin: 0 }}>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1).replace(/([A-Z])/g, ' $1')}</h1>
        </div>

        {activeTab === 'products' ? (
          <>
            <p style={{ color: '#666', marginBottom: '30px' }}>Manage your products</p>

            <div style={{ marginBottom: '40px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
              <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input type="text" name="name" placeholder="Product Name" value={form.name} onChange={handleChange} required style={{ padding: '8px' }} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <input type="number" name="price" placeholder="Price" value={form.price} onChange={handleChange} required style={{ padding: '8px' }} />
                  <input type="text" name="baseUnit" placeholder="Base Unit (e.g. 50ml, 100g) - Optional" value={form.baseUnit || ''} onChange={handleChange} style={{ padding: '8px' }} />
                </div>
                <textarea name="details" placeholder="Product Details" value={form.details} onChange={handleChange} required style={{ padding: '8px' }} />
                <input type="text" name="image" placeholder="Image URL (e.g. /images/headphone.png)" value={form.image} onChange={handleChange} required style={{ padding: '8px' }} />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={{ fontWeight: 'bold', fontSize: '14px' }}>Wholesale Price</label>
                    <input type="number" name="wholesalePrice" placeholder="Wholesale Price" value={form.wholesalePrice} onChange={handleChange} style={{ padding: '8px' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={{ fontWeight: 'bold', fontSize: '14px' }}>Wholesale Min Qty</label>
                    <input type="number" name="wholesaleQty" placeholder="e.g. 12" value={form.wholesaleQty} onChange={handleChange} style={{ padding: '8px' }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={{ fontWeight: 'bold', fontSize: '14px' }}>Bulk Price</label>
                    <input type="number" name="bulkPrice" placeholder="Bulk Price" value={form.bulkPrice} onChange={handleChange} style={{ padding: '8px' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={{ fontWeight: 'bold', fontSize: '14px' }}>Bulk Min Qty</label>
                    <input type="number" name="bulkQty" placeholder="e.g. 288" value={form.bulkQty} onChange={handleChange} style={{ padding: '8px' }} />
                  </div>
                </div>

                <div style={{ marginTop: '10px', padding: '10px', border: '1px solid #eee', borderRadius: '5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <label style={{ fontWeight: 'bold' }}>Product Varieties (Sizes/Colors/etc)</label>
                    <button type="button" onClick={addVariety} style={{ padding: '5px 10px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Add Variety</button>
                  </div>
                  {(form.varieties || []).map((variety, index) => (
                    <div key={index} style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '10px', borderRadius: '4px', background: '#fafafa' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '10px', marginBottom: '10px', alignItems: 'center' }}>
                        <input type="text" placeholder="Variety Name (e.g. Small 75ml)" value={variety.name} onChange={(e) => handleVarietyChange(index, 'name', e.target.value)} style={{ padding: '8px' }} required />
                        <input type="number" placeholder="Retail Price" value={variety.price} onChange={(e) => handleVarietyChange(index, 'price', e.target.value)} style={{ padding: '8px' }} required />
                        <input type="text" placeholder="Image URL (optional)" value={variety.image || ''} onChange={(e) => handleVarietyChange(index, 'image', e.target.value)} style={{ padding: '8px' }} />
                        <button type="button" onClick={() => removeVariety(index)} style={{ padding: '8px', backgroundColor: '#f02d34', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>X</button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px' }}>
                        <input type="number" placeholder="Wholesale Price" value={variety.wholesalePrice || ''} onChange={(e) => handleVarietyChange(index, 'wholesalePrice', e.target.value)} style={{ padding: '8px' }} />
                        <input type="number" placeholder="Wholesale Min Qty" value={variety.wholesaleQty || ''} onChange={(e) => handleVarietyChange(index, 'wholesaleQty', e.target.value)} style={{ padding: '8px' }} />
                        <input type="number" placeholder="Bulk Price" value={variety.bulkPrice || ''} onChange={(e) => handleVarietyChange(index, 'bulkPrice', e.target.value)} style={{ padding: '8px' }} />
                        <input type="number" placeholder="Bulk Min Qty" value={variety.bulkQty || ''} onChange={(e) => handleVarietyChange(index, 'bulkQty', e.target.value)} style={{ padding: '8px' }} />
                      </div>
                    </div>
                  ))}
                </div>

                <label style={{ fontWeight: 'bold', marginTop: '10px' }}>Select Brand</label>
                <select name="brandId" value={form.brandId || ''} onChange={handleChange} style={{ padding: '8px' }}>
                  <option value="">No Brand</option>
                  {brands.map(b => (
                    <option key={b._id} value={b._id}>{b.name}</option>
                  ))}
                </select>
                
                <label style={{ fontWeight: 'bold', marginTop: '10px' }}>Sub Category (Optional)</label>
                <select name="subCategory" value={form.subCategory || ''} onChange={handleChange} style={{ padding: '8px', marginBottom: '15px' }}>
                  <option value="">No Sub Category</option>
                  {subBrands.filter(sb => sb.brandId === form.brandId).map(sb => (
                    <option key={sb._id} value={sb.name}>{sb.name}</option>
                  ))}
                </select>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" style={{ flex: 1, padding: '10px', backgroundColor: '#f02d34', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                    {editingId ? 'Update Product' : 'Add Product'}
                  </button>
                  {editingId && (
                    <button type="button" onClick={cancelEdit} style={{ padding: '10px', backgroundColor: '#666', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <h2>Current Products</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
              <thead>
                <tr style={{ background: '#f5f5f5', textAlign: 'left' }}>
                  <th style={{ padding: '10px', borderBottom: '1px solid #ddd', width: '15%' }}>Name</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #ddd', width: '10%' }}>Price</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #ddd', width: '15%' }}>Wholesale</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #ddd', width: '15%' }}>Bulk</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #ddd', width: '15%' }}>Brand</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #ddd', width: '10%' }}>Image</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #ddd', width: '15%', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p._id}>
                    <td style={{ padding: '10px', borderBottom: '1px solid #ddd', wordWrap: 'break-word' }}>{p.name}</td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>PKR {p.price}</td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>{p.wholesalePrice ? `PKR ${p.wholesalePrice} (${p.wholesaleQty}+)` : 'N/A'}</td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>{p.bulkPrice ? `PKR ${p.bulkPrice} (${p.bulkQty}+)` : 'N/A'}</td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>{brands.find(b => b._id === p.brandId)?.name || 'N/A'}</td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>
                      {p.image && p.image[0] ? <img src={p.image[0]} alt="product" style={{ width: '50px', height: '50px', objectFit: 'contain', borderRadius: '4px' }} /> : 'No Image'}
                    </td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #ddd', textAlign: 'center' }}>
                      <button onClick={() => handleEdit(p)} style={{ padding: '5px 10px', backgroundColor: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', marginRight: '5px', marginBottom: '5px' }}>Edit</button>
                      <button onClick={() => handleDelete(p._id)} style={{ padding: '5px 10px', backgroundColor: '#333', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : activeTab === 'brands' ? (
          <>
            <p style={{ color: '#666', marginBottom: '30px' }}>Manage your product brands.</p>
            <div style={{ marginBottom: '40px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px', background: 'white' }}>
              <h2>{editingBrandId ? 'Edit Brand' : 'Add New Brand'}</h2>
              <form onSubmit={handleBrandSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input type="text" placeholder="Brand Name" value={brandForm.name} onChange={e => setBrandForm({ ...brandForm, name: e.target.value })} required style={{ padding: '8px' }} />
                <input type="text" placeholder="Brand Logo URL" value={brandForm.image} onChange={e => setBrandForm({ ...brandForm, image: e.target.value })} required style={{ padding: '8px' }} />
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" style={{ flex: 1, padding: '10px', backgroundColor: '#f02d34', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                    {editingBrandId ? 'Update Brand' : 'Add Brand'}
                  </button>
                  {editingBrandId && (
                    <button type="button" onClick={cancelBrandEdit} style={{ padding: '10px', backgroundColor: '#666', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <h2>Current Brands</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '20px' }}>
              {brands.map(brand => (
                <div key={brand._id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', textAlign: 'center', background: 'white', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                  <img src={brand.image} alt={brand.name} style={{ width: '80px', height: '80px', objectFit: 'contain', marginBottom: '10px' }} />
                  <h4 style={{ margin: '0 0 15px', color: '#333' }}>{brand.name}</h4>
                  <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
                    <button onClick={() => handleBrandEdit(brand)} style={{ flex: 1, padding: '5px', backgroundColor: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }}>Edit</button>
                    <button onClick={() => handleBrandDelete(brand._id)} style={{ flex: 1, padding: '5px', backgroundColor: '#333', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : activeTab === 'subbrands' ? (
          <>
            <p style={{ color: '#666', marginBottom: '30px' }}>Manage sub-categories (Sub Brands) for your products.</p>
            <div style={{ marginBottom: '40px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px', background: 'white' }}>
              <h2>{editingSubBrandId ? 'Edit Sub Brand' : 'Add New Sub Brand'}</h2>
              <form onSubmit={handleSubBrandSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <select name="brandId" value={subBrandForm.brandId} onChange={e => setSubBrandForm({ ...subBrandForm, brandId: e.target.value })} required style={{ padding: '8px' }}>
                  <option value="">Select Parent Brand</option>
                  {brands.map(b => (
                    <option key={b._id} value={b._id}>{b.name}</option>
                  ))}
                </select>
                <input type="text" placeholder="Sub Brand Name (e.g. Baby Lotion)" value={subBrandForm.name} onChange={e => setSubBrandForm({ ...subBrandForm, name: e.target.value })} required style={{ padding: '8px' }} />
                <input type="text" placeholder="Sub Brand Image URL" value={subBrandForm.image} onChange={e => setSubBrandForm({ ...subBrandForm, image: e.target.value })} required style={{ padding: '8px' }} />
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" style={{ flex: 1, padding: '10px', backgroundColor: '#f02d34', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                    {editingSubBrandId ? 'Update Sub Brand' : 'Add Sub Brand'}
                  </button>
                  {editingSubBrandId && (
                    <button type="button" onClick={cancelSubBrandEdit} style={{ padding: '10px', backgroundColor: '#666', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <h2>Current Sub Brands</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '20px' }}>
              {subBrands.map(sb => (
                <div key={sb._id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', textAlign: 'center', background: 'white', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                  <img src={sb.image} alt={sb.name} style={{ width: '80px', height: '80px', objectFit: 'contain', marginBottom: '10px' }} />
                  <h4 style={{ margin: '0 0 5px', color: '#333' }}>{sb.name}</h4>
                  <p style={{ margin: '0 0 15px', fontSize: '12px', color: '#888' }}>Brand: {brands.find(b => b._id === sb.brandId)?.name || 'Unknown'}</p>
                  <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
                    <button onClick={() => handleSubBrandEdit(sb)} style={{ flex: 1, padding: '5px', backgroundColor: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }}>Edit</button>
                    <button onClick={() => handleSubBrandDelete(sb._id)} style={{ flex: 1, padding: '5px', backgroundColor: '#333', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : activeTab === 'orders' ? (
          <>
            <p>View all orders received from customers.</p>
            {orders.length === 0 ? (
              <p>No orders received yet.</p>
            ) : (
              orders.map(order => (
                <div key={order._id} style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '15px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '10px' }}>
                    <h3 style={{ margin: 0 }}>Order ID: {order._id}</h3>
                    <select
                      value={order.status}
                      onChange={(e) => handleOrderStatus(order._id, e.target.value)}
                      style={{
                        background: order.status === 'Pending' ? '#f02d34' : order.status === 'Fulfilled' ? '#4CAF50' : order.status === 'Payment Received' ? '#1565c0' : '#333',
                        color: 'white',
                        padding: '5px 10px',
                        borderRadius: '15px',
                        fontSize: '0.9em',
                        border: 'none',
                        outline: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="Pending" style={{ color: 'black', background: 'white' }}>Pending</option>
                      <option value="Payment Received" style={{ color: 'black', background: 'white' }}>Payment Received</option>
                      <option value="Fulfilled" style={{ color: 'black', background: 'white' }}>Fulfilled</option>
                      <option value="Rejected" style={{ color: 'black', background: 'white' }}>Rejected</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 5px' }}>Customer Details</h4>
                      <p style={{ margin: '2px 0' }}><strong>Name:</strong> {order.customer.name}</p>
                      <p style={{ margin: '2px 0' }}><strong>Phone:</strong> {order.customer.phone}</p>
                      <p style={{ margin: '2px 0' }}><strong>Email:</strong> {order.customer.email || 'N/A'}</p>
                      <p style={{ margin: '2px 0' }}><strong>Address:</strong> {order.customer.address}</p>
                    </div>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 5px' }}>Order Summary</h4>
                      <ul style={{ paddingLeft: '20px', margin: '0 0 10px' }}>
                        {order.items.map(item => (
                          <li key={item._id}>{item.name} x {item.quantity} (PKR {item.price})</li>
                        ))}
                      </ul>
                      <h4 style={{ margin: 0 }}>Total: PKR {order.totalAmount}</h4>
                      <p style={{ margin: '4px 0', fontSize: '0.85em', color: '#555' }}><strong>Payment:</strong> {order.paymentMethod || 'Cash on Delivery'}</p>
                      <p style={{ margin: '5px 0', fontSize: '0.8em', color: '#666' }}>Placed On: {new Date(order.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                  <div style={{ marginTop: '12px', textAlign: 'right' }}>
                    <button
                      onClick={() => handleDeleteOrder(order._id)}
                      style={{ padding: '6px 16px', backgroundColor: '#c62828', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px' }}
                    >
                      🗑 Delete Order
                    </button>
                  </div>
                </div>
              ))
            )}
          </>
        ) : activeTab === 'banner' ? (
          <>
            <p>Customize the header and footer promotional banners separately.</p>
            <form onSubmit={handleBannerSubmit}>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                {banners.map((b, index) => (
                  <div key={index} style={{ flex: 1, minWidth: '300px', marginBottom: '40px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
                    <h2>{index === 0 ? 'Header Sale Settings' : 'Footer Sale Settings'}</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>

                      <label style={{ fontWeight: 'bold' }}>Sale Type (midText)</label>
                      <select
                        value={b.midText || ''}
                        onChange={e => setBanners(banners.map((old, i) => i === index ? { ...old, midText: e.target.value } : old))}
                        style={{ padding: '8px' }}
                      >
                        <option value="Summer Sale">Summer Sale</option>
                        <option value="Winter Sale">Winter Sale</option>
                        <option value="Flash Sale">Flash Sale</option>
                        <option value="Clearance Sale">Clearance Sale</option>
                      </select>

                      <label style={{ fontWeight: 'bold' }}>Main Big Text (largeText1)</label>
                      <input type="text" placeholder="e.g. FINE" value={b.largeText1 || ''} onChange={e => setBanners(banners.map((old, i) => i === index ? { ...old, largeText1: e.target.value } : old))} required style={{ padding: '8px' }} />

                      <label style={{ fontWeight: 'bold' }}>Second Big Text (largeText2)</label>
                      <input type="text" placeholder="e.g. SMILE" value={b.largeText2 || ''} onChange={e => setBanners(banners.map((old, i) => i === index ? { ...old, largeText2: e.target.value } : old))} style={{ padding: '8px' }} />

                      <label style={{ fontWeight: 'bold' }}>Discount / Small Text (smallText)</label>
                      <input type="text" placeholder="e.g. 20% OFF" value={b.smallText || ''} onChange={e => setBanners(banners.map((old, i) => i === index ? { ...old, smallText: e.target.value } : old))} required style={{ padding: '8px' }} />

                      <label style={{ fontWeight: 'bold' }}>Description (desc)</label>
                      <textarea placeholder="e.g. Best products for your baby" value={b.desc || ''} onChange={e => setBanners(banners.map((old, i) => i === index ? { ...old, desc: e.target.value } : old))} required style={{ padding: '8px' }} />
                    </div>
                  </div>
                ))}
              </div>
              <button type="submit" style={{ width: '100%', padding: '15px', backgroundColor: '#f02d34', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '18px', borderRadius: '8px' }}>
                Save All Banner Settings
              </button>
            </form>
          </>
        ) : activeTab === 'payment' ? (
          <>
            <p>Set your JazzCash and EasyPaisa numbers. These will be shown to customers at checkout.</p>
            <div style={{ marginTop: '20px', padding: '30px', border: '1px solid #ddd', borderRadius: '8px', maxWidth: '500px' }}>
              <h2 style={{ marginBottom: '20px' }}>Online Payment Numbers</h2>
              <form onSubmit={handlePaymentSettingsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontWeight: 'bold', color: '#cc1f1f', fontSize: '16px' }}>🔴 JazzCash Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 03001234567"
                    value={paymentSettings.jazzcash}
                    onChange={e => setPaymentSettings({ ...paymentSettings, jazzcash: e.target.value })}
                    style={{ padding: '12px', borderRadius: '8px', border: '2px solid #cc1f1f', fontSize: '16px', letterSpacing: '1px' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontWeight: 'bold', color: '#1a8a3a', fontSize: '16px' }}>🟢 EasyPaisa Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 03331234567"
                    value={paymentSettings.easypaisa}
                    onChange={e => setPaymentSettings({ ...paymentSettings, easypaisa: e.target.value })}
                    style={{ padding: '12px', borderRadius: '8px', border: '2px solid #1a8a3a', fontSize: '16px', letterSpacing: '1px' }}
                  />
                </div>

                <hr style={{ border: '1px solid #eee', margin: '5px 0' }} />
                <p style={{ fontWeight: 'bold', fontSize: '15px', color: '#1a5fb4' }}>🏦 Bank Transfer Details</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontWeight: 'bold', color: '#333' }}>Bank Name</label>
                  <input
                    type="text"
                    placeholder="e.g. HBL / Meezan Bank"
                    value={paymentSettings.bankName || ''}
                    onChange={e => setPaymentSettings({ ...paymentSettings, bankName: e.target.value })}
                    style={{ padding: '12px', borderRadius: '8px', border: '2px solid #1a5fb4', fontSize: '15px' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontWeight: 'bold', color: '#333' }}>Account Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Muhammad Ali"
                    value={paymentSettings.bankTitle || ''}
                    onChange={e => setPaymentSettings({ ...paymentSettings, bankTitle: e.target.value })}
                    style={{ padding: '12px', borderRadius: '8px', border: '2px solid #1a5fb4', fontSize: '15px' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontWeight: 'bold', color: '#333' }}>Account Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 0123456789012345"
                    value={paymentSettings.bankAccount || ''}
                    onChange={e => setPaymentSettings({ ...paymentSettings, bankAccount: e.target.value })}
                    style={{ padding: '12px', borderRadius: '8px', border: '2px solid #1a5fb4', fontSize: '15px', letterSpacing: '1px' }}
                  />
                </div>

                <hr style={{ border: '1px solid #eee', margin: '5px 0' }} />
                <p style={{ fontWeight: 'bold', fontSize: '15px', color: '#25D366' }}>💬 WhatsApp Button</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontWeight: 'bold', color: '#333' }}>WhatsApp Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 03001234567 or 923001234567"
                    value={paymentSettings.whatsapp || ''}
                    onChange={e => setPaymentSettings({ ...paymentSettings, whatsapp: e.target.value })}
                    style={{ padding: '12px', borderRadius: '8px', border: '2px solid #25D366', fontSize: '15px', letterSpacing: '1px' }}
                  />
                  <small style={{ color: '#888' }}>Customers will be redirected to this WhatsApp number when they click the green button on your website.</small>
                </div>

                <hr style={{ border: '1px solid #eee', margin: '5px 0' }} />
                <p style={{ fontWeight: 'bold', fontSize: '15px', color: '#ff7b00' }}>🚚 Shipping Settings</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontWeight: 'bold', color: '#333' }}>Standard Delivery Charges (PKR)</label>
                  <input
                    type="number"
                    placeholder="e.g. 200"
                    value={paymentSettings.shippingRate || 0}
                    onChange={e => setPaymentSettings({ ...paymentSettings, shippingRate: e.target.value })}
                    style={{ padding: '12px', borderRadius: '8px', border: '2px solid #ff7b00', fontSize: '15px', letterSpacing: '1px' }}
                  />
                  <small style={{ color: '#888' }}>This amount will be automatically added to the customer&apos;s total bill at checkout.</small>
                </div>

                <button type="submit" style={{ padding: '14px', backgroundColor: '#f02d34', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px', borderRadius: '8px', marginTop: '10px' }}>
                  💾 Save Payment Numbers
                </button>
              </form>
            </div>
          </>
        ) : activeTab === 'settings' ? (
          <>
            <p style={{ color: '#666', marginBottom: '30px' }}>Change your admin login credentials (username and password).</p>
            <div style={{ padding: '30px', background: 'white', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', maxWidth: '500px' }}>
              <form onSubmit={handleAdminCredentialsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontWeight: 'bold', fontSize: '14px' }}>New Username</label>
                  <input
                    type="text"
                    placeholder="Enter new username"
                    value={adminForm.newUsername}
                    onChange={e => setAdminForm({ ...adminForm, newUsername: e.target.value })}
                    style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontWeight: 'bold', fontSize: '14px' }}>New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={adminForm.newPassword}
                    onChange={e => setAdminForm({ ...adminForm, newPassword: e.target.value })}
                    style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px', padding: '15px', background: '#fff0f0', borderRadius: '8px' }}>
                  <label style={{ fontWeight: 'bold', fontSize: '14px', color: '#f02d34' }}>Current Password (Required to save changes)</label>
                  <input
                    type="password"
                    placeholder="Enter current password"
                    value={adminForm.currentPassword}
                    onChange={e => setAdminForm({ ...adminForm, currentPassword: e.target.value })}
                    required
                    style={{ padding: '12px', borderRadius: '8px', border: '1px solid #f02d34', outline: 'none' }}
                  />
                </div>

                <button type="submit" style={{ padding: '15px', backgroundColor: '#f02d34', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold', borderRadius: '8px', fontSize: '16px' }}>
                  Update Credentials
                </button>
              </form>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default AdminPanel;

export async function getServerSideProps({ req }) {
  const cookies = req.headers.cookie || '';
  const hasSession = cookies.includes('admin_session=');

  if (!hasSession) {
    return {
      redirect: {
        destination: '/admin/login',
        permanent: false,
      },
    };
  }

  return { props: {} };
}
