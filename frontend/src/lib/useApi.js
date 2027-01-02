import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { errorText } from './api';

// Loads `url` and keeps the last answer on screen while it reloads.
export default function useApi(url) {
  const [state, setState] = useState({ data: null, error: '' });
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const turn = ++latest.current;
    try {
      const { data } = await axios.get(url);
      if (turn === latest.current) setState({ data, error: '' });
    } catch (error) {
      if (turn === latest.current) setState((old) => ({ ...old, error: errorText(error) }));
    }
  }, [url]);

  useEffect(() => {
    reload();
    return () => {
      latest.current += 1; // ignore an answer that arrives after leaving
    };
  }, [reload]);

  const setData = useCallback((change) => setState((old) => ({ ...old, data: change(old.data) })), []);

  return { ...state, reload, setData };
}
