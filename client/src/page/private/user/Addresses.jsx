import { useState, useEffect } from 'react';
import { addressAPI } from '../../../utils/api';

export default function Addresses() {
  const [addresses, setAddresses]         = useState([]);
  const [addingAddress, setAddingAddress] = useState(false);
  const [newLabel, setNewLabel]           = useState('');
  const [newAddr, setNewAddr]             = useState('');

  useEffect(() => {
    addressAPI.getAll().then(r => setAddresses(r.data)).catch(() => {});
  }, []);

  function setDefaultAddr(id) {
    addressAPI.setDefault(id).then(() => {
      setAddresses(prev => prev.map(a => ({ ...a, is_default: a.id === id })));
    }).catch(() => {});
  }

  function removeAddr(id) {
    addressAPI.remove(id).then(() => {
      setAddresses(prev => prev.filter(a => a.id !== id));
    }).catch(() => {});
  }

  function saveAddr() {
    if (!newLabel || !newAddr) return;
    addressAPI.add({ label: newLabel, address: newAddr }).then(r => {
      setAddresses(prev => [...prev, r.data]);
      setAddingAddress(false);
      setNewLabel('');
      setNewAddr('');
    }).catch(() => {});
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">My Addresses</h1>
        <button className="btn-primary" onClick={() => setAddingAddress(true)}>+ Add New</button>
      </div>

      <div className="addresses-list">
        {addresses.map(a => (
          <div className={`card addr-card${a.is_default ? ' default' : ''}`} key={a.id}>
            <div className="addr-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <div className="field-flex">
              <p className="addr-label">
                {a.label}
                {a.is_default && <span className="addr-default-badge">Default</span>}
              </p>
              <p className="addr-text">{a.address}</p>
              <div className="addr-actions">
                {!a.is_default && (
                  <button className="set-default" onClick={() => setDefaultAddr(a.id)}>Set as Default</button>
                )}
                <button className="remove" onClick={() => removeAddr(a.id)}>Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {addingAddress && (
        <div className="card add-form">
          <input
            placeholder="Label (e.g., Home)"
            value={newLabel}
            onChange={e => setNewLabel(e.target.value)}
          />
          <input
            placeholder="Full address"
            value={newAddr}
            onChange={e => setNewAddr(e.target.value)}
          />
          <div className="form-actions">
            <button className="btn-primary" onClick={saveAddr}>Save</button>
            <button className="btn-outline" onClick={() => setAddingAddress(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}