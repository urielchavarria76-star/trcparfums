import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Package, Users, Activity, Plus, Edit, Trash2, 
  LogOut, X, Save, ArrowLeft, Search
} from 'lucide-react';

const AdminPanel = ({ isOpen, onClose }) => {
  const { user, token, logout, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const API_URL = process.env.REACT_APP_BACKEND_URL;

  useEffect(() => {
    if (isOpen && isAdmin) {
      fetchData();
    }
  }, [isOpen, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'products') {
        const res = await fetch(`${API_URL}/api/products`);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } else if (activeTab === 'users') {
        const res = await fetch(`${API_URL}/api/admin/users`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : []);
      } else if (activeTab === 'logs') {
        const res = await fetch(`${API_URL}/api/admin/logs?limit=50`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setLogs(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto?')) return;
    
    try {
      await fetch(`${API_URL}/api/products/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchData();
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const handleSaveProduct = async (product) => {
    try {
      const method = product.id ? 'PUT' : 'POST';
      const url = product.id 
        ? `${API_URL}/api/products/${product.id}`
        : `${API_URL}/api/products`;
      
      await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(product)
      });
      
      setEditingProduct(null);
      fetchData();
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await fetch(`${API_URL}/api/admin/users/${userId}/role?role=${newRole}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchData();
    } catch (error) {
      console.error('Error updating role:', error);
    }
  };

  if (!isOpen || !isAdmin) return null;

  const filteredProducts = products.filter(p => 
    p.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-auto">
      {/* Header */}
      <div className="sticky top-0 bg-[#0f0f0f] border-b border-[#2a2a2a] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-light text-white">
            Panel de <span className="text-[#c9a962]">Administrador</span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-400 text-sm">{user?.name}</span>
          <button 
            onClick={() => { logout(); onClose(); }}
            className="flex items-center gap-2 text-gray-400 hover:text-red-400 transition-colors"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#2a2a2a]">
        {[
          { id: 'products', label: 'Productos', icon: Package },
          { id: 'users', label: 'Usuarios', icon: Users },
          { id: 'logs', label: 'Actividad', icon: Activity },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-4 transition-colors ${
              activeTab === tab.id 
                ? 'text-[#c9a962] border-b-2 border-[#c9a962]' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-6">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#c9a962]"></div>
          </div>
        ) : (
          <>
            {/* Products Tab */}
            {activeTab === 'products' && (
              <div>
                {editingProduct ? (
                  <ProductForm 
                    product={editingProduct} 
                    onSave={handleSaveProduct}
                    onCancel={() => setEditingProduct(null)}
                  />
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-6">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                        <input
                          type="text"
                          placeholder="Buscar producto..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg py-2 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#c9a962]"
                        />
                      </div>
                      <button
                        onClick={() => setEditingProduct({ name: '', image: '', bottlePrice: 0, originalPrice: 0, description: '', category: 'unisex', badge: '' })}
                        className="flex items-center gap-2 px-4 py-2 bg-[#c9a962] text-black rounded-lg hover:bg-[#d4b872] transition-colors"
                      >
                        <Plus size={18} />
                        Nuevo Producto
                      </button>
                    </div>
                    
                    <div className="grid gap-4">
                      {filteredProducts.map(product => (
                        <div key={product.id} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 flex items-center gap-4">
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded-lg bg-[#0f0f0f]"
                          />
                          <div className="flex-1">
                            <h3 className="text-white font-medium">{product.name}</h3>
                            <p className="text-gray-400 text-sm">${product.bottlePrice?.toLocaleString()} MXN</p>
                          </div>
                          <span className="text-xs px-2 py-1 bg-[#c9a962]/20 text-[#c9a962] rounded">
                            {product.category}
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setEditingProduct(product)}
                              className="p-2 text-gray-400 hover:text-[#c9a962] transition-colors"
                            >
                              <Edit size={18} />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product.id)}
                              className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="grid gap-4">
                {users.map(u => (
                  <div key={u.id} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-white font-medium">{u.name}</h3>
                      <p className="text-gray-400 text-sm">{u.email}</p>
                    </div>
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      disabled={u.id === user?.id}
                      className="bg-[#0f0f0f] border border-[#2a2a2a] text-white px-3 py-2 rounded-lg focus:outline-none focus:border-[#c9a962] disabled:opacity-50"
                    >
                      <option value="cliente">Cliente</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                ))}
              </div>
            )}

            {/* Logs Tab */}
            {activeTab === 'logs' && (
              <div className="space-y-2">
                {logs.map(log => (
                  <div key={log.id} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`w-2 h-2 rounded-full ${log.success ? 'bg-green-500' : 'bg-red-500'}`}></span>
                        <span className="text-white font-medium">{log.action}</span>
                      </div>
                      <span className="text-gray-500 text-sm">
                        {new Date(log.timestamp).toLocaleString('es-MX')}
                      </span>
                    </div>
                    <div className="mt-2 text-sm text-gray-400">
                      {log.user_email && <span>Usuario: {log.user_email} | </span>}
                      {log.ip_address && <span>IP: {log.ip_address} | </span>}
                      {log.details && <span>{log.details}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// Product Form Component
const ProductForm = ({ product, onSave, onCancel }) => {
  const [formData, setFormData] = useState(product);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl text-white">
          {product.id ? 'Editar Producto' : 'Nuevo Producto'}
        </h2>
        <button type="button" onClick={onCancel} className="text-gray-400 hover:text-white">
          <X size={24} />
        </button>
      </div>

      <div>
        <label className="block text-gray-400 text-sm mb-2">Nombre</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          required
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg py-3 px-4 text-white focus:outline-none focus:border-[#c9a962]"
        />
      </div>

      <div>
        <label className="block text-gray-400 text-sm mb-2">URL de Imagen</label>
        <input
          type="url"
          value={formData.image}
          onChange={(e) => setFormData({...formData, image: e.target.value})}
          required
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg py-3 px-4 text-white focus:outline-none focus:border-[#c9a962]"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-gray-400 text-sm mb-2">Precio de Venta</label>
          <input
            type="number"
            value={formData.bottlePrice}
            onChange={(e) => setFormData({...formData, bottlePrice: parseFloat(e.target.value)})}
            required
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg py-3 px-4 text-white focus:outline-none focus:border-[#c9a962]"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-sm mb-2">Precio Original</label>
          <input
            type="number"
            value={formData.originalPrice}
            onChange={(e) => setFormData({...formData, originalPrice: parseFloat(e.target.value)})}
            required
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg py-3 px-4 text-white focus:outline-none focus:border-[#c9a962]"
          />
        </div>
      </div>

      <div>
        <label className="block text-gray-400 text-sm mb-2">Descripción</label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          required
          rows={3}
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg py-3 px-4 text-white focus:outline-none focus:border-[#c9a962] resize-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-gray-400 text-sm mb-2">Categoría</label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg py-3 px-4 text-white focus:outline-none focus:border-[#c9a962]"
          >
            <option value="hombre">Hombre</option>
            <option value="mujer">Mujer</option>
            <option value="unisex">Unisex</option>
          </select>
        </div>
        <div>
          <label className="block text-gray-400 text-sm mb-2">Etiqueta (Badge)</label>
          <input
            type="text"
            value={formData.badge || ''}
            onChange={(e) => setFormData({...formData, badge: e.target.value})}
            placeholder="Ej: Nuevo, Popular, Oferta"
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg py-3 px-4 text-white focus:outline-none focus:border-[#c9a962]"
          />
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-3 bg-[#c9a962] text-black rounded-lg hover:bg-[#d4b872] transition-colors"
        >
          <Save size={18} />
          Guardar
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 border border-[#2a2a2a] text-gray-400 rounded-lg hover:text-white hover:border-gray-500 transition-colors"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
};

export default AdminPanel;
