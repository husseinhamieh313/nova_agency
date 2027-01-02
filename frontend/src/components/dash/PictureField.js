import React, { useState } from 'react';
import axios from 'axios';
import { errorText } from '../../lib/api';

const MAX_SIDE = 1600;

// Shrinks the picture before it is sent, so the public site stays fast.
const shrink = async (file) => {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Empty picture'))), 'image/webp', 0.84);
  });
};

const PictureField = ({ value, onChange, onBusy, note }) => {
  const [state, setState] = useState({ busy: false, error: '' });

  const choose = async (event) => {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    setState({ busy: true, error: '' });
    onBusy(true);
    try {
      const picture = await shrink(file).catch(() => null);
      if (!picture) {
        setState({ busy: false, error: 'That file can’t be read as a picture. Try a JPG, PNG or WebP.' });
        return;
      }
      const { data } = await axios.post('/admin/uploads', picture, { headers: { 'Content-Type': picture.type } });
      onChange(data.url);
      setState({ busy: false, error: '' });
    } catch (error) {
      setState({ busy: false, error: errorText(error) });
    } finally {
      onBusy(false);
      input.value = '';
    }
  };

  return (
    <div>
      <p className="mb-1.5 font-semibold">Picture</p>
      <div className="flex flex-wrap gap-2">
        <label className="dash-btn cursor-pointer focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-[3px]">
          {state.busy ? 'Uploading' : value ? 'Replace picture' : 'Upload a picture'}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} disabled={state.busy} className="sr-only" />
        </label>
        {value && (
          <button type="button" onClick={() => onChange('')} className="dash-btn">
            Remove
          </button>
        )}
      </div>
      <p className={`mt-1.5 text-sm ${state.error ? 'font-semibold text-red-700' : 'text-neutral-700'}`} role={state.error ? 'alert' : undefined}>
        {state.error || note}
      </p>
    </div>
  );
};

export default PictureField;
