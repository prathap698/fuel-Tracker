import { useState, useEffect } from "react";
import "./App.css";

const API = "http://localhost:5000/api";
const emptyForm = { odometer: "", litres: "", amount: "" };

function AuthForm({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${API}/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message);
        return;
      }
      onLogin(data.token, data.name);
    } catch (err) {
      setError("Server-ku connect aagala");
    }
  };

  return (
    <div className="container">
      <h2>{mode === "login" ? "Login" : "Register"}</h2>
      <form onSubmit={handleSubmit}>
        {mode === "register" && (
          <input
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            required
          />
        )}
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          name="password"
          type="password"
          placeholder="Password (min 6 characters)"
          value={form.password}
          onChange={handleChange}
          required
        />
        <button type="submit">{mode === "login" ? "Login" : "Register"}</button>
      </form>
      {error && <p>{error}</p>}
      <button
        type="button"
        onClick={() => {
          setMode(mode === "login" ? "register" : "login");
          setError("");
        }}
      >
        {mode === "login" ? "Account illa? Register pannunga" : "Already account irukka? Login pannunga"}
      </button>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [userName, setUserName] = useState(localStorage.getItem("userName") || "");
  const [vehicles, setVehicles] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [entries, setEntries] = useState([]);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [vehicleName, setVehicleName] = useState("");
  const [startOdo, setStartOdo] = useState("");

  const handleLogin = (newToken, name) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("userName", name);
    setToken(newToken);
    setUserName(name);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    setToken("");
    setUserName("");
    setVehicles([]);
    setEntries([]);
    setSelectedId("");
    setMessage("");
  };

  // Ellaa API calls-kum token serkkum. 401 vandha auto logout.
  const apiFetch = async (url, options = {}) => {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });
    if (res.status === 401) {
      logout();
      throw new Error("Login expire");
    }
    return res;
  };

  const loadVehicles = async () => {
    try {
      const res = await apiFetch(`${API}/vehicles`);
      const data = await res.json();
      setVehicles(data);
      setSelectedId((prev) => prev || (data[0] ? data[0]._id : ""));
    } catch (err) {
      setMessage("Server-ku connect aagala");
    }
  };

  const loadEntries = async (id) => {
    if (!id) {
      setEntries([]);
      return;
    }
    try {
      const res = await apiFetch(`${API}/fuel/${id}`);
      const data = await res.json();
      setEntries(data);
    } catch (err) {
      setMessage("Server-ku connect aagala");
    }
  };

  useEffect(() => {
    if (token) loadVehicles();
  }, [token]);

  useEffect(() => {
    if (token) loadEntries(selectedId);
  }, [selectedId, token]);

  const handleVehicleChange = (e) => {
    setSelectedId(e.target.value);
    setEditId(null);
    setForm(emptyForm);
    setMessage("");
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch(`${API}/vehicles`, {
        method: "POST",
        body: JSON.stringify({
          name: vehicleName,
          fuelType: "petrol",
          startOdometer: Number(startOdo),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setMessage("Error: " + data.message);
        return;
      }
      const vehicle = await res.json();
      setVehicleName("");
      setStartOdo("");
      setMessage("Vehicle add aagiduchu!");
      setSelectedId(vehicle._id);
      loadVehicles();
    } catch (err) {
      setMessage("Server-ku connect aagala");
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const body = {
      odometer: Number(form.odometer),
      litres: Number(form.litres),
      amount: Number(form.amount),
    };

    try {
      const res = editId
        ? await apiFetch(`${API}/fuel/${editId}`, {
            method: "PUT",
            body: JSON.stringify(body),
          })
        : await apiFetch(`${API}/fuel`, {
            method: "POST",
            body: JSON.stringify({ vehicleId: selectedId, ...body }),
          });

      if (!res.ok) {
        const data = await res.json();
        setMessage("Error: " + data.message);
        return;
      }

      setMessage(editId ? "Entry update aagiduchu!" : "Entry save aagiduchu!");
      setForm(emptyForm);
      setEditId(null);
      loadEntries(selectedId);
    } catch (err) {
      setMessage("Server-ku connect aagala");
    }
  };

  const handleEdit = (e) => {
    setEditId(e._id);
    setForm({ odometer: e.odometer, litres: e.litres, amount: e.amount });
    setMessage("Edit mode: values-a maathi Update click pannunga");
  };

  const handleCancel = () => {
    setEditId(null);
    setForm(emptyForm);
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Indha entry-a delete pannattuma?")) return;
    try {
      const res = await apiFetch(`${API}/fuel/${id}`, { method: "DELETE" });
      if (!res.ok) {
        setMessage("Delete panna mudiyala");
        return;
      }
      setMessage("Entry delete aagiduchu!");
      loadEntries(selectedId);
    } catch (err) {
      setMessage("Server-ku connect aagala");
    }
  };

  // Login illa na Auth screen kaattu
  if (!token) {
    return <AuthForm onLogin={handleLogin} />;
  }

  const withMileage = entries.filter((e) => e.mileage != null);
  const totalSpent = entries.reduce((sum, e) => sum + e.amount, 0);
  const totalLitres = entries.reduce((sum, e) => sum + e.litres, 0);
  const avgMileage = withMileage.length
    ? withMileage.reduce((sum, e) => sum + e.mileage, 0) / withMileage.length
    : 0;
  const totalDistance = entries.length
    ? entries[entries.length - 1].odometer - entries[0].odometer
    : 0;

  return (
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Fuel Tracker</h2>
        <div>
          <span>Hi, {userName} </span>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label>Vehicle: </label>
        <select value={selectedId} onChange={handleVehicleChange}>
          {vehicles.length === 0 && <option value="">Vehicle illa</option>}
          {vehicles.map((v) => (
            <option key={v._id} value={v._id}>
              {v.name}
            </option>
          ))}
        </select>
      </div>

      <form onSubmit={handleAddVehicle}>
        <input
          placeholder="Vehicle name"
          value={vehicleName}
          onChange={(e) => setVehicleName(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Start odometer"
          value={startOdo}
          onChange={(e) => setStartOdo(e.target.value)}
          required
        />
        <button type="submit">Add Vehicle</button>
      </form>

      {!selectedId ? (
        <p>Mudhal-la oru vehicle add pannunga.</p>
      ) : (
        <>
          <div className="cards">
            {[
              ["Total Spent", `₹${totalSpent}`],
              ["Total Litres", totalLitres.toFixed(2)],
              ["Avg Mileage", `${avgMileage.toFixed(2)} km/l`],
              ["Distance", `${totalDistance} km`],
            ].map(([label, value]) => (
              <div key={label} className="card">
                <div className="card-label">{label}</div>
                <div className="card-value">{value}</div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <input
              name="odometer"
              type="number"
              placeholder="Odometer"
              value={form.odometer}
              onChange={handleChange}
              required
            />
            <input
              name="litres"
              type="number"
              step="0.01"
              placeholder="Litres"
              value={form.litres}
              onChange={handleChange}
              required
            />
            <input
              name="amount"
              type="number"
              placeholder="Amount"
              value={form.amount}
              onChange={handleChange}
              required
            />
            <button type="submit">{editId ? "Update" : "Add"}</button>
            {editId && (
              <button type="button" onClick={handleCancel}>
                Cancel
              </button>
            )}
          </form>

          {message && <p>{message}</p>}

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Odometer</th>
                  <th>Litres</th>
                  <th>Amount</th>
                  <th>Mileage (km/l)</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e._id}>
                    <td>{new Date(e.date).toLocaleDateString()}</td>
                    <td>{e.odometer}</td>
                    <td>{e.litres}</td>
                    <td>{e.amount}</td>
                    <td>{e.mileage ?? "-"}</td>
                    <td>
                      <button onClick={() => handleEdit(e)}>Edit</button>
                      <button onClick={() => handleDelete(e._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default App;