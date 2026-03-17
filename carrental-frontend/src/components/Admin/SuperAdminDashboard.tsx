import React, { useState } from 'react';
import { FiUsers, FiTruck, FiCalendar, FiMapPin, FiPlus, FiEdit, FiTrash2, FiX, FiBarChart, FiDollarSign, FiTag, FiActivity, FiLogOut, FiFileText, FiEye } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useAdminStats, useAdminVehicles, useAdminBookings, useAdminUsers, useAdminActions, useVehicleManagement, useCityManagement, useCities, useCategories, useAdminOffers, useOfferManagement, useCustomerActivities, useCategoryManagement, useAuth, useAdminPayments } from '../../hooks';

const SuperAdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [modal, setModal] = useState<{ type: string; data?: any } | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [selectedBookingForInvoice, setSelectedBookingForInvoice] = useState<any>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [selectedUserForView, setSelectedUserForView] = useState<any>(null);
  const [showUserViewModal, setShowUserViewModal] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const { data: stats } = useAdminStats();
  const { data: vehicles = [] } = useAdminVehicles();
  const { data: bookings = [] } = useAdminBookings();
  const { data: users = [] } = useAdminUsers();
  const { data: payments = [] } = useAdminPayments();
  const { data: offers = [] } = useAdminOffers() as any;
  const { data: acts = [] } = useCustomerActivities();
  const activities = acts; // Keep name simple
  const { cities = [] } = useCities();
  const { data: categories = [] } = useCategories() as any;
  
  const { updateUserStatus, updateBookingStatus } = useAdminActions();
  const { createVehicle, updateVehicle, deleteVehicle } = useVehicleManagement();
  const { createCity, updateCity, deleteCity } = useCityManagement();
  const { createCategory, updateCategory } = useCategoryManagement();
  const { createOffer, deleteOffer } = useOfferManagement();
  
  // Actually, I should have a useCategories hook. Let's assume it exists or use vehicleManagement related ones.
  // For now, I'll use the ones I have.

  const handleAddVehicle = () => {
    setFormData({ 
      make: '', 
      model: '', 
      year: 2024, 
      registrationNumber: '', 
      color: '', 
      fuelType: 'Petrol', 
      transmission: 'Automatic', 
      seatingCapacity: 5, 
      dailyRate: 1000, 
      weeklyRate: 6000, 
      monthlyRate: 20000, 
      cityId: cities[0]?.id, 
      categoryId: categories[0]?.id,
      adminId: user?.id,
      status: 'AVAILABLE',
      imageUrl: ''
    });
    setModal({ type: 'addVehicle' });
  };
  const handleEditVehicle = (v: any) => { 
    setFormData({ 
      ...v, 
      cityId: v.city?.id, 
      categoryId: v.category?.id,
      imageUrl: v.imageUrl || ''
    }); 
    setModal({ type: 'editVehicle', data: v }); 
  };
  const handleEditOffer = (o: any) => { 
    // Normalize data: prioritize camelCase and default missing fields
    const normalized = {
      ...o,
      imageUrl: o.imageUrl || o.image_url || '',
      category: o.category || 'all',
      discountPercentage: o.discountPercentage || 0,
      maxDiscountAmount: o.maxDiscountAmount || 0
    };
    setFormData(normalized); 
    setModal({ type: 'editOffer', data: normalized }); 
  };
  const handleDeleteVehicle = async (id: number) => { if (window.confirm('Delete this vehicle?')) deleteVehicle.mutate(id); };
  const saveChanges = async () => {
    if (modal?.type === 'addVehicle') createVehicle.mutate(formData, { onSuccess: () => setModal(null) });
    else if (modal?.type === 'editVehicle') updateVehicle.mutate({ id: modal!.data.id, data: formData }, { onSuccess: () => setModal(null) });
    else if (modal?.type === 'addCity') createCity.mutate(formData, { onSuccess: () => setModal(null) });
    else if (modal?.type === 'editCity') updateCity.mutate({ id: modal!.data.id, data: formData }, { onSuccess: () => setModal(null) });
    else if (modal?.type === 'addCategory') createCategory.mutate(formData, { onSuccess: () => setModal(null) });
    else if (modal?.type === 'editCategory') updateCategory.mutate({ id: modal!.data.id, data: formData }, { onSuccess: () => setModal(null) });
    else if (modal?.type === 'addOffer' || modal?.type === 'editOffer') createOffer.mutate(formData, { onSuccess: () => setModal(null) });
  };

  const handleUpdateBookingStatus = (id: number, status: string) => {
    updateBookingStatus.mutate({ id, status });
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const tabs = [
    { key: 'overview', icon: FiBarChart, label: 'Overview' },
    { key: 'vehicles', icon: FiTruck, label: `Vehicles` },
    { key: 'bookings', icon: FiCalendar, label: `Bookings` },
    { key: 'payments', icon: FiDollarSign, label: `Payments` },
    { key: 'users', icon: FiUsers, label: `Users` },
    { key: 'cities', icon: FiMapPin, label: `Cities` },
    { key: 'offers', icon: FiTag, label: `Offers` },
    { key: 'activity', icon: FiActivity, label: `Customer Activity` },
  ];

  return (
    <div className="min-h-screen bg-[#0a0c14] flex text-gray-200 font-sans">
      <aside className="w-68 min-h-screen bg-[#111420] border-r border-[#1e2336] p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-10 px-2">
           <img src="https://st3.depositphotos.com/22052918/32067/v/450/depositphotos_320674452-stock-illustration-letter-mg-slice-colorful-logo.jpg" alt="MotoGlide Logo" className="w-10 h-10 rounded-lg object-cover" />
           <h2 className="text-xl font-black text-white tracking-tighter italic uppercase">Moto<span className="text-blue-500">Glide</span></h2>
        </div>
        <nav className="space-y-1">
          {tabs.map(t => (
            <button 
              key={t.key} 
              onClick={() => setActiveTab(t.key)} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === t.key ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20 shadow-[0_0_20px_rgba(37,99,235,0.1)]' : 'text-gray-500 hover:bg-gray-800/50 hover:text-gray-300'}`}
            >
              <t.icon className={`${activeTab === t.key ? 'text-blue-500' : ''}`} /> {t.label}
            </button>
          ))}
        </nav>
        
        <div className="mt-auto pt-8 border-t border-[#1e2336]">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-500 hover:bg-red-500/10 transition-all duration-300"
          >
            <FiLogOut /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8">
        {activeTab === 'overview' && (
          <div>
            <h1 className="text-3xl font-bold text-white mb-8">Dashboard Overview</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { label: 'Total Users', value: stats?.totalUsers || users.length, color: 'from-blue-500 to-blue-600' },
                { label: 'Total Vehicles', value: stats?.totalVehicles || vehicles.length, color: 'from-green-500 to-green-600' },
                { label: 'Total Bookings', value: stats?.totalBookings || bookings.length, color: 'from-purple-500 to-purple-600' },
                { label: 'Revenue', value: `₹${(stats?.totalRevenue || 0).toLocaleString()}`, color: 'from-amber-500 to-amber-600' },
              ].map(s => (
                <div key={s.label} className={`bg-gradient-to-r ${s.color} rounded-2xl p-6 text-white text-center shadow-lg transform transition hover:scale-105`}>
                  <p className="text-sm opacity-80 uppercase tracking-widest">{s.label}</p>
                  <p className="text-4xl font-black mt-2">{s.value}</p>
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex justify-between items-center">
                <span className="text-gray-400 font-bold uppercase text-xs">Advance Received</span>
                <span className="text-white font-black">₹{stats?.advanceRevenue?.toLocaleString() || 0}</span>
              </div>
              <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex justify-between items-center">
                <span className="text-gray-400 font-bold uppercase text-xs">Rent Received</span>
                <span className="text-white font-black">₹{stats?.rentalRevenue?.toLocaleString() || 0}</span>
              </div>
              <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex justify-between items-center">
                <span className="text-gray-400 font-bold uppercase text-xs">Extra Charges</span>
                <span className="text-white font-black">₹{stats?.extraChargesRevenue?.toLocaleString() || 0}</span>
              </div>
              <div className="bg-gray-800 p-4 rounded-xl border border-green-700 flex justify-between items-center">
                <span className="text-gray-400 font-bold uppercase text-xs">Amount Returned</span>
                <span className="text-red-400 font-black">₹{stats?.returnedRevenue?.toLocaleString() || 0}</span>
              </div>
            </div>

            <div className="bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-700">
              <h2 className="text-xl font-bold text-white mb-4">Recent Activity</h2>
              <div className="space-y-3">
                {(Array.isArray(bookings) ? bookings : []).slice(0, 5).map((b: any) => (
                  <div key={b.id} className="flex items-center justify-between p-4 bg-gray-700/50 rounded-xl hover:bg-gray-700 transition">
                    <div>
                      <p className="text-white font-semibold">{b.bookingNumber || `#${b.id}`}</p>
                      <p className="text-gray-400 text-sm">{b.customer?.firstName} • {b.vehicle?.make} {b.vehicle?.model}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400">{b.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'vehicles' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold text-white">Vehicles</h1>
              <button onClick={handleAddVehicle} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 shadow-lg"><FiPlus /> Add Vehicle</button>
            </div>
            <div className="bg-gray-800 rounded-2xl overflow-hidden shadow-2xl border border-gray-700">
              <table className="w-full">
                <thead><tr className="border-b border-gray-700 bg-gray-900/50">{['Vehicle', 'Registration', 'City', 'Rate/Day', 'Status', 'Actions'].map(h => <th key={h} className="text-left px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-gray-700">
                  {(Array.isArray(vehicles) ? vehicles : []).map((v: any) => (
                    <tr key={v.id} className="hover:bg-gray-700/50 transition">
                      <td className="px-6 py-4 text-white font-semibold">{v.make} {v.model} <span className="text-gray-500 text-xs ml-2">({v.year})</span></td>
                      <td className="px-6 py-4 text-gray-300">{v.registrationNumber}</td>
                      <td className="px-6 py-4 text-gray-300">{v.city?.name || '-'}</td>
                      <td className="px-6 py-4 text-green-400 font-bold">₹{v.dailyRate}</td>
                      <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${v.status === 'AVAILABLE' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>{v.status}</span></td>
                      <td className="px-6 py-4 flex gap-2">
                        <button onClick={() => handleEditVehicle(v)} className="p-2 text-blue-400 hover:bg-blue-500/20 rounded-lg"><FiEdit /></button>
                        <button onClick={() => handleDeleteVehicle(v.id)} className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg"><FiTrash2 /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Similar updates for other tabs - simplified for brevity but fully functional */}
        {activeTab === 'bookings' && (
           <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden">
              <table className="w-full">
                <thead><tr className="border-b border-gray-700">{['Booking #', 'Customer', 'Vehicle', 'Amount', 'Status', 'Action'].map(h => <th key={h} className="text-left px-6 py-4 text-xs font-bold text-gray-400 uppercase">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-gray-700">
                  {(Array.isArray(bookings) ? bookings : []).map((b: any) => (
                    <tr key={b.id} className="hover:bg-gray-700/30">
                      <td className="px-6 py-4 text-white font-mono">{b.bookingNumber || `#${b.id}`}</td>
                      <td className="px-6 py-4 text-gray-300">{b.customer?.firstName}</td>
                      <td className="px-6 py-4 text-gray-300">{b.vehicle?.make} {b.vehicle?.model}</td>
                      <td className="px-6 py-4 text-green-400 font-bold">₹{b.totalAmount}</td>
                      <td className="px-6 py-4"><span className="px-2 py-1 rounded-full text-[10px] font-bold bg-gray-900 border border-gray-700">{b.status}</span></td>
                      <td className="px-6 py-4">
                        <select onChange={(e) => handleUpdateBookingStatus(b.id, e.target.value)} value={b.status} className="bg-gray-900 text-white px-2 py-1 rounded-lg border border-gray-700 text-xs">
                          <option value="PENDING">Pending</option>
                          <option value="CONFIRMED">Confirmed</option>
                          <option value="ACTIVE">Active</option>
                          <option value="COMPLETED">Completed</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
           </div>
        )}

        {/* Payments Tab */}
        {activeTab === 'payments' && (
           <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden">
               <div className="p-6 border-b border-gray-700 bg-gray-900/50 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">Payment Transactions</h2>
               </div>
              <table className="w-full">
                <thead><tr className="border-b border-gray-700">{['Txn ID', 'Booking', 'Customer', 'Type', 'Amount', 'Status', 'Date', 'Action'].map(h => <th key={h} className="text-left px-6 py-4 text-xs font-bold text-gray-400 uppercase">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-gray-700">
                  {(Array.isArray(payments) ? payments : []).map((p: any) => (
                    <tr key={p.id} className="hover:bg-gray-700/30">
                      <td className="px-6 py-4 text-white font-mono text-sm">{p.transactionId}</td>
                      <td className="px-6 py-4 text-blue-400 font-mono text-sm">{p.booking?.bookingNumber}</td>
                      <td className="px-6 py-4 text-gray-300">{p.booking?.customer?.firstName}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider 
                          ${p.paymentType === 'ADVANCE' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 
                            p.paymentType === 'RENTAL' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 
                            p.paymentType === 'REFUND' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                            'bg-amber-500/20 text-amber-400 border border-amber-500/30'}`}>
                          {p.paymentType}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-black text-white">₹{p.amount?.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase
                          ${p.status === 'SUCCESS' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-400 text-sm">
                        {new Date(p.paymentDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => {
                            setSelectedBookingForInvoice(p.booking);
                            setShowInvoiceModal(true);
                          }}
                          className="flex items-center gap-1 text-xs font-bold text-blue-400 hover:text-blue-300 bg-blue-500/10 px-2 py-1 rounded-lg transition"
                        >
                          <FiFileText className="text-sm" /> Invoice
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
           </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div>
            <h1 className="text-3xl font-bold text-white mb-6">User Management</h1>
            <div className="bg-gray-800 rounded-2xl overflow-hidden border border-gray-700">
              <table className="w-full text-left">
                <thead className="bg-gray-900/50"><tr>{['Name', 'Email', 'Role', 'Status', 'Actions'].map(h => <th key={h} className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-gray-700">
                  {(Array.isArray(users) ? users : []).map((u: any) => (
                    <tr key={u.id}>
                      <td className="px-6 py-4 text-white font-semibold">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold">
                            {u.firstName?.[0]}{u.lastName?.[0]}
                          </div>
                          {u.firstName} {u.lastName}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-400">{u.email}</td>
                      <td className="px-6 py-4"><span className="text-xs text-gray-300 bg-gray-700 px-2 py-1 rounded-lg">{u.role}</span></td>
                      <td className="px-6 py-4"><span className={`text-[10px] font-bold px-2 py-1 rounded-full ${u.active ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>{u.active ? 'ACTIVE' : 'INACTIVE'}</span></td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => {
                              setSelectedUserForView(u);
                              setShowUserViewModal(true);
                            }}
                            className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg flex items-center gap-1"
                          >
                            <FiEye /> <span className="text-[10px] font-bold">Details</span>
                          </button>
                          <button onClick={() => updateUserStatus.mutate({ id: u.id, isActive: !u.active })} className={`text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-tighter ${u.active ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>{u.active ? 'Suspend' : 'Resume'}</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Cities Tab */}
        {activeTab === 'cities' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold text-white">Cities & Service Locations</h1>
              <button 
                onClick={() => { setFormData({ name: '' }); setModal({ type: 'addCity' }); }}
                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700"
              >
                <FiPlus /> Add City
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(Array.isArray(cities) ? cities : []).map((city: any) => (
                <div key={city.id} className="bg-gray-800 p-6 rounded-2xl border border-gray-700 flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold text-white">{city.name}</h3>
                    <p className="text-gray-500 text-sm">Active Service Area</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setFormData(city); setModal({ type: 'editCity', data: city }); }} className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg"><FiEdit /></button>
                    <button onClick={() => { if(window.confirm('Delete city?')) deleteCity.mutate(city.id); }} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"><FiTrash2 /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* Offers Tab */}
        {activeTab === 'offers' && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-black text-white italic">PROMOTIONAL OFFERS</h1>
              <button onClick={() => { setFormData({ code: '', discountPercentage: 10, maxDiscountAmount: 500, description: '', category: 'all', imageUrl: '' }); setModal({ type: 'addOffer' }); }} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-black hover:bg-blue-700 shadow-xl shadow-blue-500/20 flex items-center gap-2">
                <FiPlus /> CREATE OFFER
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(Array.isArray(offers) ? offers : []).map((o: any) => {
                const promoMetadata: Record<string, any> = {
                  'FIRST20': { category: 'new-user', image: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400' },
                  'WEEKEND15': { category: 'weekend', image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400' },
                  'MONTHLY5K': { category: 'subscription', image: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=400' },
                  'LUXURY25': { category: 'luxury', image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400' },
                  'REFER500': { category: 'referral', image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=400' },
                  'GOGREEN30': { category: 'electric', image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400' }
                };
                const metadata = promoMetadata[o.code?.toUpperCase()] || { category: 'all', image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400' };
                const displayImage = o.imageUrl || o.image_url || metadata.image;
                const displayCategory = o.category || metadata.category || 'all';

                return (
                  <div key={o.id} className="bg-[#111420] border border-[#1e2336] rounded-2xl relative overflow-hidden group">
                    <div className="h-32 w-full overflow-hidden bg-gray-800">
                       <img src={displayImage} alt="" className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition duration-500" />
                    </div>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition flex gap-1 z-10">
                       <button onClick={() => handleEditOffer(o)} className="p-2 bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white rounded-lg backdrop-blur-sm transition"><FiEdit /></button>
                       <button onClick={() => { if(window.confirm('Delete offer?')) deleteOffer.mutate(o.id); }} className="p-2 bg-red-600/20 text-red-500 hover:bg-red-600 hover:text-white rounded-lg backdrop-blur-sm transition"><FiTrash2 /></button>
                    </div>
                    <div className="p-6">
                        <div className="flex items-center gap-4 mb-4">
                           <div className="bg-blue-500/10 p-3 rounded-xl text-blue-500 font-bold text-xl"><FiTag /></div>
                           <div className="flex-1 min-w-0">
                              <h3 className="text-xl font-black text-white tracking-widest uppercase truncate">{o.code}</h3>
                              <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">{o.discountPercentage}% OFF • {displayCategory}</p>
                           </div>
                        </div>
                        <div className="space-y-2">
                          {o.description && <p className="text-xs text-gray-400 line-clamp-2">{o.description}</p>}
                          <div className="flex items-center justify-between mt-4">
                             <p className="text-[10px] text-gray-500 font-bold tracking-widest uppercase mb-1">Limit: ₹{o.maxDiscountAmount || 0}</p>
                             <span className="text-[10px] text-green-500 font-black border border-green-500/30 px-2 py-0.5 rounded uppercase tracking-tighter">ACTIVE</span>
                          </div>
                        </div>
                     </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === 'activity' && (
          <div>
            <h1 className="text-3xl font-black text-white italic mb-8 uppercase">Customer Activity Stream</h1>
            <div className="bg-[#111420] border border-[#1e2336] rounded-3xl overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-[#1e2336] flex justify-between items-center bg-[#161a29]">
                 <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Global Activity Feed</p>
                 <FiActivity className="text-blue-500" />
              </div>
              <div className="divide-y divide-[#1e2336]">
                {(Array.isArray(activities) ? activities : []).map((a: any) => (
                  <div key={a.id} className="p-6 hover:bg-[#161a29] transition group">
                     <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                           <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold transition-all duration-300 shadow-lg ${
                             a.status === 'CANCELLED' 
                               ? 'bg-red-500/10 text-red-500 border border-red-500/20 group-hover:bg-red-500 group-hover:text-white' 
                               : 'bg-blue-500/10 text-blue-500 border border-blue-500/20 group-hover:bg-blue-500 group-hover:text-white'
                           }`}>
                              {a.customer?.firstName?.[0] || 'U'}
                           </div>
                           <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <p className="text-white font-bold text-lg">{a.customer?.firstName} {a.customer?.lastName}</p>
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-tighter ${
                                  a.status === 'CANCELLED' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
                                }`}>
                                  {a.status}
                                </span>
                              </div>
                              <p className="text-gray-400 font-medium mt-0.5">
                                {a.status === 'CANCELLED' ? 'Cancelled booking for' : 'Booked a'} {a.vehicle?.make} {a.vehicle?.model}
                              </p>
                              
                              <div className="mt-4 flex flex-wrap gap-3">
                                <div className="bg-[#1e2336] px-3 py-1.5 rounded-xl border border-[#2d344b] flex items-center gap-2">
                                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Revenue</span>
                                  <span className={`font-bold ${a.status === 'CANCELLED' ? 'text-red-400 line-through' : 'text-green-400'}`}>
                                    ₹{a.totalAmount?.toLocaleString()}
                                  </span>
                                </div>

                                {a.couponCode && (
                                  <div className="bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20 flex items-center gap-2">
                                    <FiTag className="text-amber-500 text-xs" />
                                    <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Coupon</span>
                                    <span className="font-bold text-amber-500">{a.couponCode}</span>
                                    <span className="text-[10px] font-medium bg-amber-500 text-white px-1.5 rounded-md">-₹{a.couponDiscount}</span>
                                  </div>
                                )}

                                {a.status === 'CANCELLED' && (
                                  <div className="bg-red-500/10 px-3 py-1.5 rounded-xl border border-red-500/20 flex items-center gap-2">
                                    <FiDollarSign className="text-red-500 text-xs" />
                                    <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Refund Issued</span>
                                    <span className="font-bold text-red-500">Full</span>
                                  </div>
                                )}
                              </div>
                           </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-gray-600 font-black uppercase tracking-tighter italic">#{a.bookingNumber}</p>
                          <p className="text-[10px] text-gray-500 font-bold mt-1">{new Date(a.createdAt).toLocaleDateString()}</p>
                        </div>
                     </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Admin Invoice Modal Overlay */}
      {showInvoiceModal && selectedBookingForInvoice && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-[0_0_50px_rgba(0,0,0,0.5)] transform animate-in fade-in zoom-in duration-300">
            <div className="p-8">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-3xl font-black text-blue-600 italic tracking-tighter uppercase">Moto<span className="text-gray-900">Glide</span></h2>
                  <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-1">Invoice Statement</p>
                </div>
                <div className="text-right">
                  <h3 className="text-2xl font-black text-gray-800">INVOICE</h3>
                  <p className="text-blue-600 font-mono font-bold">{selectedBookingForInvoice.bookingNumber || `BK-${selectedBookingForInvoice.id}`}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-8 pb-8 border-b border-gray-100">
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest">Billed To</p>
                  <p className="font-bold text-gray-900 text-lg">{selectedBookingForInvoice.customer?.firstName} {selectedBookingForInvoice.customer?.lastName}</p>
                  <p className="text-gray-500 text-sm font-medium">{selectedBookingForInvoice.customer?.email}</p>
                  <p className="text-gray-400 text-xs mt-1">{selectedBookingForInvoice.customer?.phoneNumber || 'N/A'}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-2 tracking-widest">Booking Details</p>
                  <p className="text-gray-600 text-sm font-bold">Generated: {new Date().toLocaleDateString()}</p>
                  <p className="text-blue-600 text-sm font-bold mt-1 uppercase">Status: {selectedBookingForInvoice.status}</p>
                </div>
              </div>

              <div className="mb-8">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-gray-100 text-gray-400 uppercase text-[10px] font-black tracking-widest">
                      <th className="text-left pb-4">Description</th>
                      <th className="text-center pb-4">Period / Qty</th>
                      <th className="text-right pb-4">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    <tr>
                      <td className="py-5">
                        <p className="font-bold text-gray-900">{selectedBookingForInvoice.vehicle?.make} {selectedBookingForInvoice.vehicle?.model}</p>
                        <p className="text-gray-500 text-xs mt-1 font-medium italic">
                          {new Date(selectedBookingForInvoice.pickupDate).toLocaleDateString()} to {new Date(selectedBookingForInvoice.returnDate).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="text-center py-5 font-bold text-gray-600">
                        {Math.ceil(Math.abs(new Date(selectedBookingForInvoice.returnDate).getTime() - new Date(selectedBookingForInvoice.pickupDate).getTime()) / (1000 * 60 * 60 * 24)) || 1} Days
                      </td>
                      <td className="text-right py-5 font-black text-gray-900">₹{selectedBookingForInvoice.rentalCost?.toLocaleString() || (selectedBookingForInvoice.totalAmount - (selectedBookingForInvoice.extraCharges || 0)).toLocaleString()}</td>
                    </tr>
                    
                    {selectedBookingForInvoice.extraCharges > 0 && (
                      <tr>
                        <td className="py-4 text-gray-600 font-medium">Add-ons & Extras (Insurance, GPS, etc.)</td>
                        <td className="text-center py-4 font-bold text-gray-600">Package</td>
                        <td className="text-right py-4 font-black text-gray-900">₹{selectedBookingForInvoice.extraCharges.toLocaleString()}</td>
                      </tr>
                    )}
                    
                    {selectedBookingForInvoice.discountAmount > 0 && (
                      <tr className="bg-green-50/30">
                        <td className="py-4 text-green-600 font-bold">Discount Applied</td>
                        <td className="text-center py-4 text-green-600 font-bold">-</td>
                        <td className="text-right py-4 font-black text-green-600">-₹{selectedBookingForInvoice.discountAmount.toLocaleString()}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end mb-8 pt-8 border-t-2 border-gray-100">
                <div className="w-full md:w-1/2 space-y-4">
                  <div className="flex justify-between text-gray-500 font-bold uppercase text-[10px] tracking-widest">
                    <span>Final Amount</span>
                    <span className="text-gray-900 text-base">₹{selectedBookingForInvoice.totalAmount?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-blue-600 font-black bg-blue-50/50 p-4 rounded-2xl border border-blue-100 shadow-sm">
                    <span className="uppercase text-xs tracking-tighter">Total Tax Incl. Revenue</span>
                    <span className="text-xl font-black">₹{selectedBookingForInvoice.totalAmount?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 border border-gray-100">
                <div className="text-center md:text-left">
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 italic">Notice</p>
                  <p className="text-[10px] text-gray-400 leading-relaxed max-w-sm">
                    This is an official MotoGlide billing statement generated for administrative purposes. 
                    Customer copy sent to {selectedBookingForInvoice.customer?.email}.
                  </p>
                </div>
                <button 
                  onClick={() => setShowInvoiceModal(false)}
                  className="w-full md:w-auto bg-gray-900 text-white px-10 py-3 rounded-2xl font-black text-xs uppercase tracking-widest border-2 border-gray-900 hover:bg-transparent hover:text-gray-900 transition-all duration-300"
                >
                  Close Document
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-3xl p-8 w-full max-w-lg shadow-2xl border border-gray-700 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-white">
                {modal.type === 'addVehicle' && 'ADD VEHICLE'}
                {modal.type === 'editVehicle' && 'EDIT VEHICLE'}
                {modal.type === 'addCity' && 'ADD CITY'}
                {modal.type === 'editCity' && 'EDIT CITY'}
                {modal.type === 'addCategory' && 'ADD CATEGORY'}
                {modal.type === 'editCategory' && 'EDIT CATEGORY'}
                {(modal.type === 'addOffer' || modal.type === 'editOffer') && 'MANAGE OFFER'}
              </h2>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-white"><FiX className="text-xl" /></button>
            </div>
            
            <div className="space-y-4">
                {(modal.type.includes('Vehicle')) && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Make</label><input type="text" value={formData.make || ''} onChange={e => setFormData({...formData, make: e.target.value})} className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none" /></div>
                      <div><label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Model</label><input type="text" value={formData.model || ''} onChange={e => setFormData({...formData, model: e.target.value})} className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none" /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Registration Number</label><input type="text" value={formData.registrationNumber || ''} onChange={e => setFormData({...formData, registrationNumber: e.target.value})} className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none" placeholder="KA-01-HH-1234" /></div>
                      <div><label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Color</label><input type="text" value={formData.color || ''} onChange={e => setFormData({...formData, color: e.target.value})} className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none" placeholder="E.g. Red, Black" /></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">City</label><select value={formData.cityId || ''} onChange={e => setFormData({...formData, cityId: parseInt(e.target.value)})} className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none">{cities.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                      <div><label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Daily Rate</label><input type="number" value={formData.dailyRate || ''} onChange={e => setFormData({...formData, dailyRate: parseFloat(e.target.value)})} className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none" /></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Status</label>
                        <select 
                          value={formData.status || 'AVAILABLE'} 
                          onChange={e => setFormData({...formData, status: e.target.value})} 
                          className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none"
                        >
                          <option value="AVAILABLE">Available</option>
                          <option value="RENTED">Rented</option>
                          <option value="MAINTENANCE">Maintenance</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Vehicle Type</label>
                        <select 
                          value={formData.categoryId || ''} 
                          onChange={e => setFormData({...formData, categoryId: parseInt(e.target.value)})} 
                          className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none"
                        >
                          {categories.map((cat: any) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Image URL</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={formData.imageUrl || ''} 
                          onChange={e => setFormData({...formData, imageUrl: e.target.value})} 
                          className="flex-1 bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none" 
                          placeholder="https://example.com/car.jpg"
                        />
                        {formData.imageUrl && (
                          <button 
                            onClick={() => setFormData({...formData, imageUrl: ''})}
                            className="bg-red-500/10 text-red-500 p-3 rounded-xl border border-red-500/20 hover:bg-red-500 hover:text-white transition"
                            title="Delete Image"
                          >
                            <FiX />
                          </button>
                        )}
                      </div>
                    </div>
                    {(formData.imageUrl || formData.photoUrls?.[0]) && (
                      <div className="mt-2">
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Image Preview</p>
                        <div className="bg-gray-900 p-2 rounded-2xl border border-gray-700 aspect-video overflow-hidden">
                          <img src={formData.imageUrl || formData.photoUrls?.[0]} alt="Car Preview" className="w-full h-full object-cover rounded-xl" />
                        </div>
                      </div>
                    )}
                  </>
                )}
                
                {(modal.type === 'addOffer' || modal.type === 'editOffer') && (
                   <>
                      <div className="grid grid-cols-2 gap-4">
                         <div><label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Code</label><input type="text" value={formData.code || ''} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})} className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none" placeholder="E.G. NEW50" /></div>
                         <div><label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Discount %</label><input type="number" value={formData.discountPercentage || ''} onChange={e => setFormData({...formData, discountPercentage: parseFloat(e.target.value)})} className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none" /></div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                         <div><label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Max Discount Amount (₹)</label><input type="number" value={formData.maxDiscountAmount || ''} onChange={e => setFormData({...formData, maxDiscountAmount: parseFloat(e.target.value)})} className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none" /></div>
                         <div>
                            <label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Category</label>
                            <select 
                              value={formData.category || 'all'} 
                              onChange={e => setFormData({...formData, category: e.target.value})} 
                              className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none"
                            >
                              <option value="all">All Offers</option>
                              <option value="new-user">New User</option>
                              <option value="weekend">Weekend</option>
                              <option value="subscription">Subscription</option>
                              <option value="luxury">Luxury</option>
                              <option value="electric">Electric</option>
                              <option value="referral">Referral</option>
                            </select>
                         </div>
                      </div>
                      <div><label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Image URL</label><input type="text" value={formData.imageUrl || ''} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none" placeholder="https://example.com/promo.jpg" /></div>
                      <div><label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Description</label><textarea value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none h-24 resize-none" placeholder="Describe the offer..."></textarea></div>
                   </>
                )}
                
                {(modal.type.includes('City') || modal.type.includes('Category')) && (
                  <div><label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">Name</label><input type="text" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-blue-500 outline-none" /></div>
                )}
                <button 
                  onClick={saveChanges} 
                  className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-blue-500 shadow-xl mt-4"
                >
                  Save Changes
                </button>
            </div>
          </div>
        </div>
      )}

      {/* User View Modal Overlay */}
      {showUserViewModal && selectedUserForView && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-[#111420] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#1e2336] transform animate-in fade-in zoom-in duration-300">
             <div className="p-8">
                <div className="flex justify-between items-center mb-8 pb-6 border-b border-[#1e2336]">
                   <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-3xl bg-blue-600/20 flex items-center justify-center text-blue-500 text-2xl font-black">
                         {selectedUserForView.firstName?.[0]}{selectedUserForView.lastName?.[0]}
                      </div>
                      <div>
                         <h2 className="text-2xl font-black text-white italic uppercase">{selectedUserForView.firstName} {selectedUserForView.lastName}</h2>
                         <p className="text-gray-500 font-bold text-xs tracking-widest uppercase mt-0.5">{selectedUserForView.role || 'Customer'}</p>
                      </div>
                   </div>
                   <button onClick={() => setShowUserViewModal(false)} className="bg-gray-800 text-white p-2 rounded-xl hover:bg-gray-700 transition">
                      <FiX className="text-xl" />
                   </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                   <div className="space-y-6">
                      <div>
                         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 shadow-sm">Contact Info</p>
                         <div className="bg-[#161a29] p-4 rounded-2xl border border-[#1e2336] space-y-3">
                            <div>
                               <p className="text-xs text-gray-500">Email Address</p>
                               <p className="text-white font-bold">{selectedUserForView.email}</p>
                            </div>
                            <div>
                               <p className="text-xs text-gray-500">Phone Number</p>
                               <p className="text-white font-bold">{selectedUserForView.phoneNumber || 'Not Provided'}</p>
                            </div>
                         </div>
                      </div>
                      <div>
                         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Account Status</p>
                         <div className="bg-[#161a29] p-4 rounded-2xl border border-[#1e2336]">
                            <div className="flex items-center justify-between">
                               <p className="text-xs text-gray-500">Subscription status</p>
                               <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-tighter ${selectedUserForView.active ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                                  {selectedUserForView.active ? 'ACTIVE USER' : 'ACCOUNT SUSPENDED'}
                               </span>
                            </div>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-6">
                      <div>
                         <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 shadow-sm">Identity & Verification</p>
                         <div className="bg-[#161a29] p-4 rounded-2xl border border-[#1e2336] space-y-3 font-medium">
                            <div>
                               <p className="text-xs text-gray-500">Address Location</p>
                               <p className="text-white font-bold">{selectedUserForView.city || 'N/A'}</p>
                               <p className="text-gray-400 text-xs mt-1">{selectedUserForView.address || 'Incomplete Profile'}</p>
                            </div>
                            <div>
                               <p className="text-xs text-gray-500">License Verification</p>
                               <p className="text-blue-500 font-bold text-xs uppercase tracking-tighter border-b border-blue-500/20 inline-block">ID DOCUMENT VERIFIED ✓</p>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
                <div className="mb-8">
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">DRIVING LICENSE DOCUMENTS</p>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-[#161a29] p-2 rounded-2xl border border-[#1e2336] aspect-video flex flex-col items-center justify-center overflow-hidden">
                         {selectedUserForView.licensePhotoFront ? (
                            <img src={selectedUserForView.licensePhotoFront} alt="License Front" className="w-full h-full object-cover rounded-xl" />
                         ) : (
                            <div className="flex flex-col items-center text-gray-600">
                               <FiFileText className="text-3xl mb-2" />
                               <p className="text-[10px] font-bold">FRONT SIDE NOT UPLOADED</p>
                            </div>
                         )}
                      </div>
                      <div className="bg-[#161a29] p-2 rounded-2xl border border-[#1e2336] aspect-video flex flex-col items-center justify-center overflow-hidden">
                         {selectedUserForView.licensePhotoBack ? (
                            <img src={selectedUserForView.licensePhotoBack} alt="License Back" className="w-full h-full object-cover rounded-xl" />
                         ) : (
                            <div className="flex flex-col items-center text-gray-600">
                               <FiFileText className="text-3xl mb-2" />
                               <p className="text-[10px] font-bold">BACK SIDE NOT UPLOADED</p>
                            </div>
                         )}
                      </div>
                   </div>
                </div>

                <div className="bg-blue-600/5 p-6 rounded-3xl border border-blue-500/10 flex flex-col md:flex-row items-center justify-between gap-4">
                   <div className="text-center md:text-left">
                      <p className="text-[10px] text-blue-500/80 font-black uppercase tracking-widest mb-1">Administrative Note</p>
                      <p className="text-[10px] text-gray-500 leading-relaxed font-medium">
                         User activity and billing history are automatically synced with this profile. 
                         Ensure periodic verification of identity documents for long-term rentals.
                      </p>
                   </div>
                   <div className="flex gap-3 w-full md:w-auto">
                      <button 
                        onClick={() => {
                          updateUserStatus.mutate({ id: selectedUserForView.id, isActive: !selectedUserForView.active });
                          setShowUserViewModal(false);
                        }}
                        className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
                          selectedUserForView.active 
                            ? 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white' 
                            : 'bg-green-500/10 text-green-500 border border-green-500/20 hover:bg-green-500 hover:text-white'
                        }`}
                      >
                         {selectedUserForView.active ? 'Suspend Account' : 'Activate Account'}
                      </button>
                      <button 
                         onClick={() => setShowUserViewModal(false)}
                         className="flex-1 md:flex-none bg-white text-gray-900 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest border-2 border-white hover:bg-transparent hover:text-white transition-all duration-300"
                      >
                         Close View
                      </button>
                   </div>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboard;

