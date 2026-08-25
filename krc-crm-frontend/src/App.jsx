import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [readings, setReadings] = useState([]);
  const [form, setForm] = useState({
    readingDate: '',
    locality: '',
    street: '',
    house: '',
    apartment: '',
    xvsCurrent: '',
    gvsCurrent: '',
    note: ''
  });

  const API_URL = 'http://213.165.61.19:8086/api/Readings';

  // Загрузка данных при старте
  useEffect(() => {
    fetchReadings();
  }, []);

  const fetchReadings = async () => {
    try {
      const res = await axios.get(API_URL);
      setReadings(res.data);
    } catch (err) {
      console.error('Ошибка загрузки:', err);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        const response = await axios.post(API_URL, {
        readingDate: form.readingDate,
        locality: form.locality,
        street: form.street,
        house: form.house,
        apartment: form.apartment,
        xvS_Current: parseFloat(form.xvsCurrent) || 0,
        gvS_Current: parseFloat(form.gvsCurrent) || 0,
        note: form.note
      });

      console.log('Saved',responce.data);
      setForm({
        readingDate: '',
        locality: '',
        street: '',
        house: '',
        apartment: '',
        xvsCurrent: '',
        gvsCurrent: '',
        note: ''
      });
      fetchReadings();
    } catch (err) {
      console.error('Ошибка сохранения:', err);
      if (err.response) {
	console.log('server answer:',err.response.data);
	console.log('status:',err.response.status);
	alert('server error'+JSON.stringify(err.response.data));
	}else{
	alert('nets error or another..');
	}
    }
  };

  return (
    <div className="container">
      <h1>📊 Показания счётчиков</h1>

      <form onSubmit={handleSubmit} className="form">
        <input name="readingDate" type="date" value={form.readingDate} onChange={handleChange} required />
        <input name="locality" placeholder="Населённый пункт" value={form.locality} onChange={handleChange} required />
        <input name="street" placeholder="Улица" value={form.street} onChange={handleChange} />
        <input name="house" placeholder="Дом" value={form.house} onChange={handleChange} required />
        <input name="apartment" placeholder="Квартира" value={form.apartment} onChange={handleChange} />
        <input name="xvsCurrent" type="number" step="0.001" placeholder="ХВС тек." value={form.xvsCurrent} onChange={handleChange} required />
        <input name="gvsCurrent" type="number" step="0.001" placeholder="ГВС тек." value={form.gvsCurrent} onChange={handleChange} />
        <input name="note" placeholder="Примечание" value={form.note} onChange={handleChange} />
        <button type="submit">Сохранить</button>
      </form>

      <table className="table">
        <thead>
          <tr>
            <th>Дата</th>
            <th>Нас.пункт</th>
            <th>Улица</th>
            <th>Дом</th>
            <th>Кв.</th>
            <th>ХВС</th>
            <th>ГВС</th>
            <th>Прим.</th>
          </tr>
        </thead>
        <tbody>
          {readings.map((r) => (
            <tr key={r.id}>
              <td>{r.readingDate}</td>
              <td>{r.locality}</td>
              <td>{r.street || ''}</td>
              <td>{r.house}</td>
              <td>{r.apartment || ''}</td>
              <td>{r.xvsCurrent}</td>
              <td>{r.gvsCurrent || 0}</td>
              <td>{r.note || ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
