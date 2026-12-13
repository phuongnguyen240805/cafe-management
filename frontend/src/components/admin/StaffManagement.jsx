import { useTranslation } from "../../i18n/Language";
import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import toast from 'react-hot-toast';
const StaffManagement = () => {
  const {
    t,
    locale,
    language
  } = useTranslation();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    username: '',
    password: ''
  });
  const fetchStaff = async () => {
    setLoading(true);
    try {
      const res = await API.get('/staff');
      setStaff(res.data || []);
    } catch (err) {
      toast.error(t('Failed to load staff list'));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchStaff();
  }, []);
  const handleChange = e => setForm({
    ...form,
    [e.target.name]: e.target.value
  });
  const handleCreate = async e => {
    e.preventDefault();
    if (!form.name || !form.username || !form.password) return toast.error(t('Fill all fields'));
    try {
      const res = await API.post('/staff', form);
      setStaff(s => [res.data, ...s]);
      setForm({
        name: '',
        username: '',
        password: ''
      });
      toast.success(t('Staff created'));
    } catch (err) {
      toast.error(t('Failed to create staff'));
    }
  };
  const handleDelete = async id => {
    if (!confirm(t('Delete this staff member?'))) return;
    try {
      await API.delete(`/staff/${id}`);
      setStaff(s => s.filter(p => p.id !== id));
      toast.success(t('Staff deleted'));
    } catch (err) {
      toast.error(t('Failed to delete staff'));
    }
  };
  return <>

      <section className="admin-section">
        <h2>{t("Staff Management")}</h2>

        <div className="staff-grid">
          <form className="staff-form" onSubmit={handleCreate}>
            <h3>{t("Add Staff")}</h3>
            <div className="form-group">
              <label htmlFor="staffmanagement-field-1">{t("Name")}</label>
              <input name="name" value={form.name} onChange={handleChange} id="staffmanagement-field-1" />
            </div>
            <div className="form-group">
              <label htmlFor="staffmanagement-field-2">{t("Username")}</label>
              <input name="username" value={form.username} onChange={handleChange} type="text" id="staffmanagement-field-2" />
            </div>
            <div className="form-group">
              <label htmlFor="staffmanagement-field-3">{t("Password")}</label>
              <input name="password" value={form.password} onChange={handleChange} type="password" id="staffmanagement-field-3" />
            </div>
            <button className="btn-primary" type="submit">{t("Create Staff")}</button>
          </form>

          <div className="staff-list">
            <h3>{t("Existing Staff")}</h3>
            {loading ? <p>{t("Loading...")}</p> : <table className="admin-table">
                <thead>
                  <tr>
                    <th>{t("Name")}</th>
                    <th>{t("Username")}</th>
                    <th>{t("Role")}</th>
                    <th>{t("Created")}</th>
                    <th>{t("Action")}</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map(s => <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{s.username}</td>
                      <td>{s.role}</td>
                      <td>{new Date(s.created_at).toLocaleString(locale)}</td>
                      <td>
                        <button className="btn-danger" onClick={() => handleDelete(s.id)}>{t("Delete")}</button>
                      </td>
                    </tr>)}
                </tbody>
              </table>}
          </div>
        </div>
      </section>
    </>;
};
export default StaffManagement;
