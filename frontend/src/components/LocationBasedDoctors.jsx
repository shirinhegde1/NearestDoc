import React, { useState, useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { assets } from '../assets/assets';
import { useNavigate } from 'react-router-dom';

const LocationBasedDoctors = () => {
  const { doctors } = useContext(AppContext);
  const [userLocation, setUserLocation] = useState('');
  const [nearbyDoctors, setNearbyDoctors] = useState([]);
  const [bestDoctors, setBestDoctors] = useState([]);
  const [symptoms, setSymptoms] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);
  const navigate = useNavigate();

  // Function to calculate distance between two points (simplified)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    // This is a simplified distance calculation
    // In a real app, you would use a more accurate formula like Haversine
    return Math.sqrt(Math.pow(lat1 - lat2, 2) + Math.pow(lon1 - lon2, 2));
  };

  // Mock doctor locations (in a real app, these would come from the database)
  const doctorLocations = {
    'doc1': { lat: 51.5074, lng: -0.1278 }, // London
    'doc2': { lat: 51.5074, lng: -0.1278 },
    'doc3': { lat: 51.5074, lng: -0.1278 },
    'doc4': { lat: 51.5074, lng: -0.1278 },
    'doc5': { lat: 51.5074, lng: -0.1278 },
    'doc6': { lat: 51.5074, lng: -0.1278 },
    'doc7': { lat: 51.5074, lng: -0.1278 },
    'doc8': { lat: 51.5074, lng: -0.1278 },
    'doc9': { lat: 51.5074, lng: -0.1278 },
    'doc10': { lat: 51.5074, lng: -0.1278 },
    'doc11': { lat: 51.5074, lng: -0.1278 },
    'doc12': { lat: 51.5074, lng: -0.1278 },
    'doc13': { lat: 51.5074, lng: -0.1278 },
    'doc14': { lat: 51.5074, lng: -0.1278 },
    'doc15': { lat: 51.5074, lng: -0.1278 }
  };

  // Function to find nearby doctors based on location
  const findNearbyDoctors = (location, allDoctors) => {
    // For demo purposes, we'll return doctors whose addresses contain the location keyword
    // In a real implementation, this would use geolocation APIs and distance calculations
    return allDoctors.filter(doctor => 
      doctor.address.line1.toLowerCase().includes(location.toLowerCase()) ||
      doctor.address.line2.toLowerCase().includes(location.toLowerCase())
    );
  };

  // Function to find best doctors based on symptoms
  const findBestDoctorsBySymptoms = (symptomText, allDoctors) => {
    // Map common symptoms to specialities
    const symptomToSpeciality = {
      'headache': 'Neurologist',
      'migraine': 'Neurologist',
      'back': 'Neurologist',
      'pain': 'General physician',
      'fever': 'General physician',
      'cold': 'General physician',
      'cough': 'General physician',
      'skin': 'Dermatologist',
      'rash': 'Dermatologist',
      'acne': 'Dermatologist',
      'child': 'Pediatricians',
      'baby': 'Pediatricians',
      'kids': 'Pediatricians',
      'stomach': 'Gastroenterologist',
      'digestion': 'Gastroenterologist',
      'heart': 'Cardiologist',
      'chest': 'Cardiologist',
      'women': 'Gynecologist',
      'female': 'Gynecologist',
      'hormone': 'Endocrinologist',
      'diabetes': 'Endocrinologist'
    };

    // Find matching speciality
    let matchedSpeciality = 'General physician'; // default
    const symptomKeywords = symptomText.toLowerCase().split(' ');
    
    for (const [symptom, speciality] of Object.entries(symptomToSpeciality)) {
      if (symptomKeywords.some(keyword => symptom.includes(keyword))) {
        matchedSpeciality = speciality;
        break;
      }
    }

    // Return doctors with matching speciality, sorted by experience
    return allDoctors
      .filter(doctor => doctor.speciality === matchedSpeciality)
      .sort((a, b) => {
        // Sort by experience (descending) and then by fees (ascending)
        const experienceA = parseInt(a.experience);
        const experienceB = parseInt(b.experience);
        if (experienceB !== experienceA) {
          return experienceB - experienceA;
        }
        return a.fees - b.fees;
      });
  };

  // Get user's current location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setIsLoading(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // In a real app, you would reverse geocode these coordinates to get an address
        setUserLocation(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`);
        setIsLoading(false);
        setUseCurrentLocation(true);
      },
      (err) => {
        setIsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setError('Location access denied. Please enable location permissions in your browser settings or enter your location manually.');
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setError('Location information is unavailable. Please enter your location manually.');
        } else if (err.code === err.TIMEOUT) {
          setError('The request to get your location timed out. Please try again or enter your location manually.');
        } else {
          setError('Unable to retrieve your location. Please enter your location manually.');
        }
      }
    );
  };

  const handleFindDoctors = () => {
    if (!userLocation.trim() && !useCurrentLocation) {
      setError('Please enter your location or use current location');
      return;
    }

    setIsLoading(true);
    setError('');

    // Simulate API call delay
    setTimeout(() => {
      try {
        // Find nearby doctors
        const nearby = findNearbyDoctors(userLocation, doctors);
        setNearbyDoctors(nearby);

        // Find best doctors based on symptoms
        const best = symptoms ? findBestDoctorsBySymptoms(symptoms, doctors) : [];
        setBestDoctors(best);

        if (nearby.length === 0) {
          setError('No doctors found near your location. Showing all doctors instead.');
          setNearbyDoctors(doctors);
        }
      } catch (err) {
        setError('Failed to find doctors. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }, 1000);
  };

  // Load all doctors by default
  useEffect(() => {
    if (doctors.length > 0 && nearbyDoctors.length === 0) {
      setNearbyDoctors(doctors);
    }
  }, [doctors]);

  return (
    <div className="mt-10 mb-10 p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Find Doctors Near You</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="location">
            Your Location
          </label>
          <div className="flex gap-2">
            <input
              id="location"
              type="text"
              placeholder="Enter your city or area"
              value={userLocation}
              onChange={(e) => {
                setUserLocation(e.target.value);
                setUseCurrentLocation(false);
              }}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5f6FFF]"
            />
            <button
              onClick={getCurrentLocation}
              disabled={isLoading}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition duration-300 disabled:opacity-50"
              title="Requires browser location permissions"
            >
              Use Current
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="text-xs text-gray-500">Common locations:</span>
            <button 
              onClick={() => setUserLocation('London')} 
              className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded"
            >
              London
            </button>
            <button 
              onClick={() => setUserLocation('Richmond')} 
              className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded"
            >
              Richmond
            </button>
            <button 
              onClick={() => setUserLocation('Ring Road')} 
              className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded"
            >
              Ring Road
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">Tip: For best results, enter your city or area name</p>
        </div>
        
        <div>
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="symptoms">
            Your Symptoms (Optional)
          </label>
          <input
            id="symptoms"
            type="text"
            placeholder="e.g., headache, fever, stomach pain"
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5f6FFF]"
          />
        </div>
      </div>
      
      <div className="text-center mb-4">
        <button
          onClick={handleFindDoctors}
          disabled={isLoading}
          className="bg-[#5f6FFF] hover:bg-[#4a54cc] text-white font-bold py-2 px-6 rounded-full transition duration-300 ease-in-out transform hover:scale-105 disabled:opacity-50"
        >
          {isLoading ? 'Searching...' : 'Find Doctors'}
        </button>
      </div>
      
      {error && (
        <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg text-center">
          {error}
          {error.includes('location permissions') && (
            <p className="text-xs mt-2">
              To enable location access, please:
              <br />1. Click the location icon in your browser's address bar
              <br />2. Select "Allow" for location permissions
              <br />3. Refresh the page and try again
            </p>
          )}
        </div>
      )}
      
      {/* Nearby Doctors Section */}
      <div className="mt-8">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Doctors Near {userLocation || 'You'}</h3>
        {nearbyDoctors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {nearbyDoctors.slice(0, 6).map((doctor) => (
              <div 
                key={doctor._id} 
                className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/appointment/${doctor._id}`)}
              >
                <div className="flex items-center mb-3">
                  <img 
                    src={doctor.image} 
                    alt={doctor.name} 
                    className="w-16 h-16 rounded-full object-cover mr-4"
                  />
                  <div>
                    <h4 className="font-bold text-gray-800">{doctor.name}</h4>
                    <p className="text-sm text-gray-600">{doctor.speciality}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  {doctor.address.line1}, {doctor.address.line2}
                </p>
                <p className="text-sm text-gray-600">
                  Experience: {doctor.experience} | Fees: ₹{doctor.fees}
                </p>
                <div className="mt-2 text-xs text-gray-500">
                  Click to book appointment
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600 text-center py-4">No doctors found in your area.</p>
        )}
      </div>
      
      {/* Best Doctors by Symptoms */}
      {symptoms && bestDoctors.length > 0 && (
        <div className="mt-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Best Doctors for "{symptoms}"</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {bestDoctors.slice(0, 3).map((doctor) => (
              <div 
                key={doctor._id} 
                className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/appointment/${doctor._id}`)}
              >
                <div className="flex items-center mb-3">
                  <img 
                    src={doctor.image} 
                    alt={doctor.name} 
                    className="w-16 h-16 rounded-full object-cover mr-4"
                  />
                  <div>
                    <h4 className="font-bold text-gray-800">{doctor.name}</h4>
                    <p className="text-sm text-gray-600">{doctor.speciality}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  Experience: {doctor.experience} | Fees: ₹{doctor.fees}
                </p>
                <div className="mt-2 text-xs text-gray-500">
                  Recommended for your symptoms
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LocationBasedDoctors;