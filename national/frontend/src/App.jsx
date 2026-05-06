import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';

const API_URL = '/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(localStorage.getItem('user'));

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100">
        {token && (
          <nav className="bg-blue-600 text-white p-4">
            <div className="container mx-auto flex justify-between items-center">
              <h1 className="text-xl font-bold">National Park</h1>
              <div className="space-x-4">
                <Link to="/" className="hover:underline">Home</Link>
                <Link to="/cars" className="hover:underline">Cars</Link>
                <Link to="/payments" className="hover:underline">Payments</Link>
                <button onClick={logout} className="hover:underline">Logout ({user})</button>
              </div>
            </div>
          </nav>
        )}
        <Routes>
          <Route path="/login" element={!token ? <Login setToken={setToken} setUser={setUser} /> : <Navigate to="/" />} />
          <Route path="/register" element={!token ? <Register /> : <Navigate to="/" />} />
          <Route path="/" element={token ? <Home /> : <Navigate to="/login" />} />
          <Route path="/cars" element={token ? <Cars token={token} /> : <Navigate to="/login" />} />
          <Route path="/payments" element={token ? <Payments token={token} /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

function Login({ setToken, setUser }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', data.username);
      setToken(data.token);
      setUser(data.username);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-4">Login</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)}
            className="w-full p-2 border rounded mb-4" required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}
            className="w-full p-2 border rounded mb-4" required />
          <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">Login</button>
        </form>
        <p className="mt-4 text-center">
          Don't have an account? <Link to="/register" className="text-blue-600">Register</Link>
        </p>
      </div>
    </div>
  );
}

function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    }
  };

  if (success) return <Navigate to="/login" />;

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-4">Register</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)}
            className="w-full p-2 border rounded mb-4" required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}
            className="w-full p-2 border rounded mb-4" required />
          <button type="submit" className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700">Register</button>
        </form>
        <p className="mt-4 text-center">
          Already have an account? <Link to="/login" className="text-blue-600">Login</Link>
        </p>
      </div>
    </div>
  );
}

function Home() {
  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8 text-center">Welcome to National Park Parking System</h1>
      <div className="grid md:grid-cols-2 gap-8">
        <Link to="/cars" className="bg-blue-500 text-white p-8 rounded-lg text-center hover:bg-blue-600">
          <h2 className="text-2xl font-bold mb-2">Car Management</h2>
          <p>Register and manage vehicles</p>
        </Link>
        <Link to="/payments" className="bg-green-500 text-white p-8 rounded-lg text-center hover:bg-green-600">
          <h2 className="text-2xl font-bold mb-2">Payment Management</h2>
          <p>Track and manage payments</p>
        </Link>
      </div>
    </div>
  );
}

function Cars({ token }) {
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState({ plateNumber: '', driverName: '', phoneNumber: '' });
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');

  const fetchCars = async () => {
    const res = await fetch(`${API_URL}/cars`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    setCars(data);
  };

  useEffect(() => { fetchCars(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${API_URL}/cars/${editingId}` : `${API_URL}/cars`;
    
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form)
    });
    
    if (res.ok) {
      setForm({ plateNumber: '', driverName: '', phoneNumber: '' });
      setEditingId(null);
      fetchCars();
    }
  };

  const handleEdit = (car) => {
    setForm({ plateNumber: car.plateNumber, driverName: car.driverName, phoneNumber: car.phoneNumber });
    setEditingId(car.id);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this car?')) {
      await fetch(`${API_URL}/cars/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      fetchCars();
    }
  };

  const filteredCars = cars.filter(c => 
    c.plateNumber.toLowerCase().includes(search.toLowerCase()) ||
    c.driverName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Car Management</h1>
      
      <form onSubmit={handleSubmit} className="bg-white p-4 rounded mb-6 shadow">
        <div className="grid md:grid-cols-3 gap-4">
          <input type="text" placeholder="Plate Number" value={form.plateNumber} onChange={e => setForm({...form, plateNumber: e.target.value})}
            className="p-2 border rounded" required />
          <input type="text" placeholder="Driver Name" value={form.driverName} onChange={e => setForm({...form, driverName: e.target.value})}
            className="p-2 border rounded" required />
          <input type="text" placeholder="Phone Number" value={form.phoneNumber} onChange={e => setForm({...form, phoneNumber: e.target.value})}
            className="p-2 border rounded" required />
        </div>
        <button type="submit" className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          {editingId ? 'Update Car' : 'Add Car'}
        </button>
        {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ plateNumber: '', driverName: '', phoneNumber: '' }); }}
          className="mt-4 ml-2 bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>}
      </form>

      <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
        className="p-2 border rounded mb-4 w-full md:w-64" />

      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded shadow">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-3 text-left">Plate Number</th>
              <th className="p-3 text-left">Driver Name</th>
              <th className="p-3 text-left">Phone Number</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCars.map(car => (
              <tr key={car.id} className="border-t hover:bg-gray-50">
                <td className="p-3">{car.plateNumber}</td>
                <td className="p-3">{car.driverName}</td>
                <td className="p-3">{car.phoneNumber}</td>
                <td className="p-3">
                  <button onClick={() => handleEdit(car)} className="text-blue-600 hover:underline mr-2">Edit</button>
                  <button onClick={() => handleDelete(car.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredCars.length === 0 && <p className="text-center py-4 text-gray-500">No cars found</p>}
      </div>
    </div>
  );
}

function Payments({ token }) {
  const [payments, setPayments] = useState([]);
  const [form, setForm] = useState({ plateNumber: '', driverName: '', duration: '', amount: '' });
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');

  const fetchPayments = async () => {
    const res = await fetch(`${API_URL}/payments`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    setPayments(data);
  };

  useEffect(() => { fetchPayments(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${API_URL}/payments/${editingId}` : `${API_URL}/payments`;
    
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form)
    });
    
    if (res.ok) {
      setForm({ plateNumber: '', driverName: '', duration: '', amount: '' });
      setEditingId(null);
      fetchPayments();
    }
  };

  const handleEdit = (payment) => {
    setForm({ plateNumber: payment.plateNumber, driverName: payment.driverName, duration: payment.duration, amount: payment.amount });
    setEditingId(payment.id);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this payment?')) {
      await fetch(`${API_URL}/payments/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      fetchPayments();
    }
  };

  const filteredPayments = payments.filter(p => 
    p.plateNumber.toLowerCase().includes(search.toLowerCase()) ||
    p.driverName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Payment Management</h1>
      
      <form onSubmit={handleSubmit} className="bg-white p-4 rounded mb-6 shadow">
        <div className="grid md:grid-cols-2 gap-4">
          <input type="text" placeholder="Plate Number" value={form.plateNumber} onChange={e => setForm({...form, plateNumber: e.target.value})}
            className="p-2 border rounded" required />
          <input type="text" placeholder="Driver Name" value={form.driverName} onChange={e => setForm({...form, driverName: e.target.value})}
            className="p-2 border rounded" required />
          <input type="text" placeholder="Duration (e.g., 2 hours)" value={form.duration} onChange={e => setForm({...form, duration: e.target.value})}
            className="p-2 border rounded" required />
          <input type="number" placeholder="Amount" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})}
            className="p-2 border rounded" required />
        </div>
        <button type="submit" className="mt-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
          {editingId ? 'Update Payment' : 'Add Payment'}
        </button>
        {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ plateNumber: '', driverName: '', duration: '', amount: '' }); }}
          className="mt-4 ml-2 bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>}
      </form>

      <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
        className="p-2 border rounded mb-4 w-full md:w-64" />

      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded shadow">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-3 text-left">Plate Number</th>
              <th className="p-3 text-left">Driver Name</th>
              <th className="p-3 text-left">Duration</th>
              <th className="p-3 text-left">Amount</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayments.map(payment => (
              <tr key={payment.id} className="border-t hover:bg-gray-50">
                <td className="p-3">{payment.plateNumber}</td>
                <td className="p-3">{payment.driverName}</td>
                <td className="p-3">{payment.duration}</td>
                <td className="p-3">${payment.amount}</td>
                <td className="p-3">
                  <button onClick={() => handleEdit(payment)} className="text-blue-600 hover:underline mr-2">Edit</button>
                  <button onClick={() => handleDelete(payment.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredPayments.length === 0 && <p className="text-center py-4 text-gray-500">No payments found</p>}
      </div>
    </div>
  );
}

export default App;