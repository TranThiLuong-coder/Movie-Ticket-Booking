import { useState, useEffect } from 'react';

const useFetch = (fetchFn, deps = []) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let isMounted = true;
        setLoading(true);
        setError(null);

        fetchFn()
        .then((res) => {
            if (isMounted) setData(res);
        })
        .catch((err) => {
            if (isMounted) setError(err.message || 'Có lỗi xảy ra');
        })
        .finally(() => {
            if (isMounted) setLoading(false);
        });

        return () => {
        isMounted = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);

    return { data, loading, error };
};

export default useFetch;