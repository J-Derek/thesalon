import { useEffect, useState, useCallback, useMemo } from 'react';
import { DEFAULT_SALON_CONFIG, DEFAULT_SERVICES } from '../config/salonConfig';
import { getSalonConfig } from '../services/configRepository';
import { listServices } from '../services/servicesRepository';
import { SalonDataContext } from './salonDataContext';

const SalonDataProvider = ({ children }) => {
  const [config, setConfig] = useState(DEFAULT_SALON_CONFIG);
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [loading, setLoading] = useState(false);

  const refreshSalonData = useCallback(async () => {
    setLoading(true);
    try {
      const [nextConfig, nextServices] = await Promise.all([
        getSalonConfig(),
        listServices({ includeInactive: false }),
      ]);
      setConfig(nextConfig);
      setServices(nextServices);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getSalonConfig(), listServices({ includeInactive: false })])
      .then(([nextConfig, nextServices]) => {
        if (!active) return;
        setConfig(nextConfig);
        setServices(nextServices);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      config,
      services,
      loading,
      refreshSalonData,
    }),
    [config, services, loading, refreshSalonData],
  );

  return <SalonDataContext.Provider value={value}>{children}</SalonDataContext.Provider>;
};

export default SalonDataProvider;
