import React, { useState, useEffect } from 'react';

const Compass: React.FC = () => {
  const [heading, setHeading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      let currentHeading: number | null = null;
      // For iOS devices
      if ((event as any).webkitCompassHeading) {
        currentHeading = (event as any).webkitCompassHeading;
      } 
      // For other devices
      else if (event.alpha !== null) {
        currentHeading = 360 - event.alpha;
      }
      
      if (currentHeading !== null) {
        setHeading(Math.round(currentHeading));
      }
    };

    const requestPermissions = async () => {
      // Check for DeviceOrientationEvent support
      if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
        try {
          const permission = await (DeviceOrientationEvent as any).requestPermission();
          if (permission === 'granted') {
            window.addEventListener('deviceorientation', handleOrientation);
          } else {
            setError('Permission for device orientation was denied.');
          }
        } catch (err) {
          setError('Error requesting device orientation permission.');
          console.error(err);
        }
      } else {
        // Handle devices that don't require explicit permission
        window.addEventListener('deviceorientation', handleOrientation);
      }
    };
    
    requestPermissions();

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      {error ? (
        <p className="text-red-500">{error}</p>
      ) : heading !== null ? (
        <>
          <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-full bg-secondary border-4 border-gray-600 flex items-center justify-center">
            {/* Compass Rose */}
            <div className="absolute w-full h-full text-text-primary font-bold text-xl">
              <span className="absolute top-2 left-1/2 -translate-x-1/2">N</span>
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2">S</span>
              <span className="absolute left-2 top-1/2 -translate-y-1/2">W</span>
              <span className="absolute right-2 top-1/2 -translate-y-1/2">E</span>
            </div>
            {/* Needle */}
            <div
              className="w-full h-full transition-transform duration-500 ease-in-out"
              style={{ transform: `rotate(${heading}deg)` }}
            >
              <div className="absolute top-1/2 left-1/2 w-2 h-1/2 bg-red-500 transform -translate-x-1/2 -translate-y-full origin-bottom rounded-t-full"></div>
              <div className="absolute top-1/2 left-1/2 w-2 h-1/2 bg-text-primary transform -translate-x-1/2 origin-bottom rounded-b-full"></div>
            </div>
             <div className="absolute w-4 h-4 bg-gray-700 rounded-full z-10"></div>
          </div>
          <div className="mt-8 text-4xl font-mono bg-secondary px-4 py-2 rounded-lg">
            {heading}°
          </div>
        </>
      ) : (
        <p className="text-text-secondary">Point your device to the sky to calibrate, then hold it flat to see your heading.</p>
      )}
    </div>
  );
};

export default Compass;
