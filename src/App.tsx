import { useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import Layout from './Layout/Layout'
import { useGetMeQuery } from './Redux/Features/auth/auth.api'
import { SocketProvider } from './contexts/SocketProvider'
import ScrollToTopButton from './common/ScrollToTop'
import ScrollToTopOnMount from './common/ScrollToTopOnMount'
import { useAppSelector } from './hooks/useRedux'

function App() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)
  const { data: userData } = useGetMeQuery(undefined, {
    skip: !isAuthenticated,
  })
  const user = userData?.data

  const fetchCountryFromIP = async (): Promise<string | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        console.log('Geolocation not supported');
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;

            // Use reverse geocoding to get country from coordinates
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
              {
                headers: {
                  'User-Agent': 'YourAppName/1.0'
                }
              }
            );
            const data = await response.json();

            const country = data.address?.country || null;
            console.log('Detected country:', country);
            if (country) {
              localStorage.setItem('userCountry', country);
            }
            resolve(country);
          } catch (error) {
            console.error('Error reverse geocoding:', error);
            resolve(null);
          }
        },
        (error) => {
          console.error('Geolocation error:', error.message);
          resolve(null);
        },
        {
          timeout: 10000,
          enableHighAccuracy: false,
        }
      );
    });
  };

  useEffect(() => {
    // Check if country is already stored
    const storedCountry = localStorage.getItem('userCountry');

    if (!storedCountry) {
      // Fetch country from geolocation
      const getCountry = async () => {
        await fetchCountryFromIP();
      };
      getCountry();
    } else {
      console.log('Using stored country:', storedCountry);
    }
  }, []);

  return (
    <>
      <ScrollToTopOnMount />
      {user ? (
        <SocketProvider userId={user._id} userType={user.role === 'VENDOR' ? 'VENDOR' : 'CUSTOMER'}>
          <Toaster position="top-center" />
          <Layout />
        </SocketProvider>
      ) : (
        <div>
          <Toaster position="top-center" />
          <Layout />
        </div>
      )}
      <div className="fixed border size-20">
        <ScrollToTopButton />
      </div>
    </>
  );
}

export default App;
