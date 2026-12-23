export function getLiveLocation() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported in this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        let address = `${lat}, ${lng}`;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
            { headers: { Accept: 'application/json' } }
          );
          if (res.ok) {
            const data = await res.json();
            address = data.display_name || address;
          }
        } catch {
          // Reverse geocode fail ho tab bhi coordinates usable rahenge
        }

        resolve({
          address,
          lat,
          lng,
          coordinates: [lng, lat], 
        });
      },
      (err) => {
        const messages = {
          1: 'Location permission denied. Browser settings se Allow karo.',
          2: 'Location unavailable. Windows Location Services / GPS check karo.',
          3: 'Location request timed out. Dobara try karo.',
        };
        reject(new Error(messages[err.code] || err.message || 'Unable to fetch location.'));
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 30000,
      }
    );
  });
}