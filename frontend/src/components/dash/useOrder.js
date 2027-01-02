import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { errorText } from '../../lib/api';

// Moves rows of a list up and down and saves the new order.
export default function useOrder({ data, setData, reload }, url, onSaved) {
  const [saving, setSaving] = useState(false);

  const move = async (index, by) => {
    const next = [...data];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    setData(() => next);
    setSaving(true);
    try {
      await axios.put(url, { ids: next.map((row) => row.id) });
      onSaved();
    } catch (error) {
      toast.error(errorText(error));
      reload();
    } finally {
      setSaving(false);
    }
  };

  return { move, saving };
}
