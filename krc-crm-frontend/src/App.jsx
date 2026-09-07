import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://213.165.61.19:8086/api/Readings';
const EXPORT_URL = 'http://213.165.61.19:8086/api/Readings/export';
const ADMIN_PIN = '123';

function App() {
  const [readings, setReadings] = useState([]);
  const [form, setForm] = useState({
    readingDate: '',
    locality: '',
    street: '',
    house: '',
    apartment: '',
    xvsPrevious: '',
    gvsPrevious: '',
    xvsCurrent: '',
    gvsCurrent: '',
    note: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [editForm, setEditForm] = useState({});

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
      await axios.post(API_URL, {
        readingDate: form.readingDate,
        locality: form.locality,
        street: form.street,
        house: form.house,
        apartment: form.apartment,
        xvsPrevious: parseFloat(String(form.xvsPrevious.replace(',', '.'))) || 0,
        gvsPrevious: parseFloat(String(form.gvsPrevious.replace(',', '.'))) || 0,
        xvsCurrent: parseFloat(String(form.xvsCurrent.replace(',', '.'))) || 0,
        gvsCurrent: parseFloat(String(form.gvsCurrent.replace(',', '.'))) || 0,
        note: form.note
      });
      resetForm();
      fetchReadings();
    } catch (err) {
      console.error('Ошибка сохранения:', err);
      if (err.response?.status === 409) {
        const data = err.response.data;
        alert(`Конфликт предыдущих показаний!
Предыдущие в БД: ХВС=${data.currentPrevious?.xvsPrevious ?? '-'}, ГВС=${data.currentPrevious?.gvsPrevious ?? '-'}
Предложено: ХВС=${data.suggestedPrevious?.xvsPrevious ?? '-'}, ГВС=${data.suggestedPrevious?.gvsPrevious ?? '-'}
Введено: ХВС=${data.inputPrevious?.xvsPrevious ?? '-'}, ГВС=${data.inputPrevious?.gvsPrevious ?? '-'}
Чтобы перезаписать, отредактируйте запись вручную.`);
      } else {
        alert('Ошибка: ' + (err.response?.data?.error || err.message));
      }
    }
  };

  const resetForm = () => {
    setForm({
      readingDate: '',
      locality: '',
      street: '',
      house: '',
      apartment: '',
      xvsPrevious: '',
      gvsPrevious: '',
      xvsCurrent: '',
      gvsCurrent: '',
      note: ''
    });
  };

  // --- Редактирование ---
  const openEditModal = (reading) => {
    setEditingId(reading.Id);
    setEditForm(reading);
    setPin('');
    setPinError('');
    setShowModal(true);
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async () => {
    if (pin !== ADMIN_PIN) {
      setPinError('Неверный ПИН-код');
      return;
    }
	console.log('editingId:', editingId);
    try {
      const payload = {
        pin: pin,
        readingDate: editForm.readingDate,
        locality: editForm.locality,
        street: editForm.street || '',
        house: editForm.house,
        apartment: editForm.apartment || '',
        xvsPrevious: parseFloat(String(editForm.xvS_Previous || '').replace(',', '.')) || 0,
        gvsPrevious: parseFloat(String(editForm.gvS_Previous || '').replace(',', '.')) || 0,
        xvsCurrent: parseFloat(String(editForm.xvS_Current || '').replace(',', '.')) || 0,
        gvsCurrent: parseFloat(String(editForm.gvS_Current || '').replace(',', '.')) || 0,
        note: editForm.note || ''
      };
      console.log('Sending PUT payload:', JSON.stringify(payload));
      const response = await axios.put(`${API_URL}/${editingId}`, payload);
      console.log('PUT response:', response.data);
      setShowModal(false);
      fetchReadings();
    } catch (err) {
      console.error('Ошибка обновления:', err);
      if (err.response) {
        console.log('Тело ошибки:', err.response.data);
        alert('Ошибка: ' + JSON.stringify(err.response.data));
      } else {
        alert('Ошибка: ' + err.message);
      }
    }
  };

  // --- Удаление ---
  const handleDelete = async (Id) => {   //id=>Id

    if (!window.confirm('Удалить запись?')) return;
    const pin = prompt('Enter PIN for delete:');
    if (pin !== ADMIN_PIN) {
        alert('Not valid PIN. Deleting aborted.');
        return;
        }

    console.log('Deleting ID: ', Id);
    try {
      await axios.delete(`${API_URL}/${Id}`, {
        headers: {'X-PIN': pin}
      });
      fetchReadings();
    } catch (err) {
      console.error('Ошибка удаления:', err);
      alert('Ошибка: ' + (err.response?.data?.error || err.message));
    }
  };

  // --- Экспорт ---
  const handleExport = () => {
    window.open(EXPORT_URL, '_blank');
  };

  const formatDate = (dateStr) => dateStr ? dateStr.split('T')[0] : '';

  return (
    <div className="container">
      <h1>📊 Показания счётчиков</h1>

      <form onSubmit={handleSubmit} className="form">
        <input name="readingDate" type="date" value={form.readingDate} onChange={handleChange} required />
        <input name="locality" placeholder="Населённый пункт *" value={form.locality} onChange={handleChange} required />
        <input name="street" placeholder="Улица" value={form.street} onChange={handleChange} />
        <input name="house" placeholder="Дом *" value={form.house} onChange={handleChange} required />
        <input name="apartment" placeholder="Квартира" value={form.apartment} onChange={handleChange} />

        <input name="xvsPrevious" type="text" inputMode="decimal" placeholder="ХВС пред." value={form.xvsPrevious} onChange={handleChange} />
        <input name="gvsPrevious" type="text" inputMode="decimal" placeholder="ГВС пред." value={form.gvsPrevious} onChange={handleChange} />
        <input name="xvsCurrent" type="text" inputMode="decimal" placeholder="ХВС тек. *" value={form.xvsCurrent} onChange={handleChange} required />
        <input name="gvsCurrent" type="text" inputMode="decimal" placeholder="ГВС тек." value={form.gvsCurrent} onChange={handleChange} />
        <input name="note" placeholder="Примечание" value={form.note} onChange={handleChange} />

        <button type="submit" className="btn-submit">Сохранить</button>
        <button type="button" className="btn-export" onClick={handleExport} style={{ gridColumn: 'span 1' }}>📥 Excel</button>
      </form>

      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Дата</th>
              <th>Нас.пункт</th>
              <th>Улица</th>
              <th>Дом</th>
              <th>Кв.</th>
              <th>ХВС пред.</th>
              <th>ХВС тек.</th>
              <th>ГВС пред.</th>
              <th>ГВС тек.</th>
              <th>Прим.</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {readings.map((r) => (
              <tr key={r.Id}>
                <td>{r.readingDate}</td>
                <td>{r.locality}</td>
                <td>{r.street || ''}</td>
                <td>{r.house}</td>
                <td>{r.apartment || ''}</td>
                <td>{r.xvS_Previous ?? ''}</td>
                <td>{r.xvS_Current ?? ''}</td>
                <td>{r.gvS_Previous ?? ''}</td>
                <td>{r.gvS_Current ?? ''}</td>
                <td>{r.note || ''}</td>
                <td className="actions">
                  <button className="btn-edit" onClick={() => openEditModal(r)}>Изм.</button>
                  <button className="btn-delete" onClick={() => handleDelete(r.Id)}>Уд.</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>Редактирование записи #{editingId}</h3>
            <input name="readingDate" type="date" value={formatDate(editForm.readingDate)} onChange={handleEditChange} />
            <input name="locality" placeholder="Населённый пункт" value={editForm.locality || ''} onChange={handleEditChange} />
            <input name="street" placeholder="Улица" value={editForm.street || ''} onChange={handleEditChange} />
            <input name="house" placeholder="Дом" value={editForm.house || ''} onChange={handleEditChange} />
            <input name="apartment" placeholder="Квартира" value={editForm.apartment || ''} onChange={handleEditChange} />
            
            <input name="xvS_Previous" type="text" inputMode="decimal" placeholder="ХВС пред." value={editForm.xvS_Previous ?? ''} onChange={handleEditChange} />
            <input name="gvS_Previous" type="text" inputMode="decimal" placeholder="ГВС пред." value={editForm.gvS_Previous ?? ''} onChange={handleEditChange} />
            <input name="xvS_Current" type="text" inputMode="decimal" placeholder="ХВС тек." value={editForm.xvS_Current ?? ''} onChange={handleEditChange} />
            <input name="gvS_Current" type="text" inputMode="decimal" placeholder="ГВС тек." value={editForm.gvS_Current ?? ''} onChange={handleEditChange} />
            
            <input name="note" placeholder="Примечание" value={editForm.note || ''} onChange={handleEditChange} />

            <input
              type="password"
              placeholder="Введите ПИН-код для сохранения"
              value={pin}
              onChange={(e) => { setPin(e.target.value); setPinError(''); }}
            />
            {pinError && <div className="error-text">{pinError}</div>}

            <div className="modal-actions">
              <button className="cancel" onClick={() => setShowModal(false)}>Отмена</button>
              <button className="save" onClick={handleEditSubmit}>Сохранить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

