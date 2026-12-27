import { useState } from 'react';

const VEHICLE_CATEGORIES = [
  { value: 'bicycle', label: '🚲 Bicycle' },
  { value: 'threewheeler', label: '🛺 Three Wheeler' },
  { value: 'scooter', label: '🛵 Scooter' },
];

const TYPE_OPTIONS = {
  bicycle: ['Mountain', 'Road', 'Hybrid', 'Other'],
  threewheeler: ['Standard', 'Tourist', 'AC'],
  scooter: ['Electric', 'Petrol', 'Other'],
};

const inputStyle = "w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all";

export default function BicycleForm({ bicycle, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    bicyclenumber: bicycle?.bicyclenumber || '',
    name: bicycle?.name || '',
    vehicleCategory: bicycle?.vehicleCategory || 'bicycle',
    type: bicycle?.type || 'Mountain',
    pricePerHour: bicycle?.pricePerHour ?? 0,
    pricePerDay: bicycle?.pricePerDay ?? 0,
    pricePerWeek: bicycle?.pricePerWeek ?? 0,
    image: bicycle?.image || '',
    description: bicycle?.description || '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCategoryChange = (catValue) => {
    const firstType = TYPE_OPTIONS[catValue][0];
    setForm({ ...form, vehicleCategory: catValue, type: firstType, image: '' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };
  const currentTypes = TYPE_OPTIONS[form.vehicleCategory] || TYPE_OPTIONS.bicycle;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
      {/* Vehicle Category Selector */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
          Vehicle Category
        </label>
        <div className="grid grid-cols-2 gap-2">
          {VEHICLE_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              disabled={!!bicycle}
              onClick={() => handleCategoryChange(cat.value)}
              className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                form.vehicleCategory === cat.value
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-extrabold shadow-sm'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
              } ${bicycle ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
          Vehicle Number
        </label>
        <input
          name="bicyclenumber"
          value={form.bicyclenumber}
          onChange={handleChange}
          placeholder={form.vehicleCategory === 'threewheeler' ? 'e.g. TW-001' : form.vehicleCategory === 'scooter' ? 'e.g. SC-001' : 'e.g. BK-001'}
          className={inputStyle}
          required
          disabled={!!bicycle}
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
          Vehicle Name
        </label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder={form.vehicleCategory === 'threewheeler' ? 'Tuk-Tuk Safari Spec' : form.vehicleCategory === 'scooter' ? 'Udawalawe Scooter' : 'Mountain Explorer X'}
          className={inputStyle}
          required
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
          Type / Variant
        </label>
        <select
          name="type"
          value={form.type}
          onChange={handleChange}
          className={inputStyle}
        >
          {currentTypes.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div className="flex space-x-2 pt-2">
        <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-2.5 px-4 rounded-xl flex-1 transition-all shadow-md text-sm">
          {bicycle ? 'Update Vehicle' : 'Add Vehicle'}
        </button>
        <button type="button" onClick={onCancel} className="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 font-bold py-2.5 px-4 rounded-xl transition-all text-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}