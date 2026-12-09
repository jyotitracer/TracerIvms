
import axios from 'axios';
import storage from '@/services/storagefile';
import Constants from '@/common/constants';
import { ref } from 'vue';
import { showToast,showToastMessage } from '@/services/toast'; 
import { getGoogleMapKey} from '@/services/userstate'; // Import the global state
import { loadGoogleMaps } from '@/services/googleMapsLoader';
import { Capacitor } from '@capacitor/core';


const results = [];
let globalToken = ''; // Define a global variable for the token
let Domain_Name='';

// Function to initialize the token with a promise
const initializeToken = () => {
  return storage.get('login_data')
    .then(data => {
      if (data !== null) {
        globalToken = data.token; // Update the global token variable
      }
    })
    .catch(error => {
      console.error('Error initializing token:', error);
      throw error;
    });
};

 const RetriveDomainName = () => {

  return storage.get('Domain_Name')
    .then(data => {
      if (data !== null) {
        Domain_Name = Constants.Url_Prefix+data+Constants.Url_Postfix; 
      }
    })
    .catch(error => {
      console.error('Error initializing token:', error);
      throw error;
    });
    
};
const getResponseMessage = (data, fallback = '') => {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  return data.message || data.msg || data.error || data.statusText || fallback;
};

const getApiStatusMessage = (status, data) => {
  const serverMessage = getResponseMessage(data);
  switch (status) {
    case 200:
      return serverMessage || 'Request successful.';
    case 204:
      return 'no data available';
    case 400:
      return serverMessage || 'Bad request. Please check the entered details.';
    case 401:
      return serverMessage || 'Unauthorized. You do not have access to this resource.';
    case 403:
      return serverMessage || 'Session expired or login failed. Please sign in again.';
    case 404:
      return serverMessage || 'Requested service was not found. Please try again later.';
    case 500:
      return serverMessage || 'Server error. Please try again after some time.';
    default:
      return serverMessage || (status ? `Unexpected error (${status}). Please try again.` : 'Something went wrong. Please try again.');
  }
};

const handleApiResponse = (response, options = {}) => {
  const { showSuccessToast = false, showEmptyToast = true, showErrorToast = true } = options;
  const status = response?.status;
  const message = getApiStatusMessage(status, response?.data);

  if (status === 200) {
    if (showSuccessToast && message) showToastMessage(message, 'primary');
  } else if (status === 204) {
    if (showEmptyToast) showToastMessage(message, 'medium');
  } else if (showErrorToast) {
    showToastMessage(message, 'danger');
  }

  return response;
};

const handleApiError = (error, options = {}) => {
  const { showErrorToast = true } = options;
  const status = error?.response?.status;
  const message = getApiStatusMessage(status, error?.response?.data);

  if (showErrorToast) {
    showToastMessage(message, 'danger');
  }

  console.error('Error fetching data:', status || 'unknown', error?.response?.data || error?.message || error);
  error.userMessage = message;
  error.statusCode = status;
  throw error;
};

const ReqGetDoaminName = (postData, options = {}) => {
  console.log(" request_API", Constants.First_API_URL + "\n" + JSON.stringify(postData));

  return axios.post(Constants.First_API_URL, postData)
    .then(response => {
      if (response.status === 200) {
        console.log("response", response.data);
      }
      return handleApiResponse(response, { showEmptyToast: false, ...options });
    })
    .catch(error => handleApiError(error, options));
};

// Login API using promises
const ReqLogin_withoutTok = (postData, controller, command, options = {}) => {
  return RetriveDomainName()
    .then(() => {
      console.log(command + " request_API", Domain_Name + controller + "/" + command + JSON.stringify(postData));
      return axios.post(Domain_Name + controller + "/" + command, postData);
    })
    .then(response => {
      console.log("response", command + " " + response.status);
      return handleApiResponse(response, { showEmptyToast: false, ...options });
    })
    .catch(error => handleApiError(error, options));
};

const getPlaceApi = async (query) => {
  await loadGoogleMaps();

  const service = new google.maps.places.PlacesService(document.createElement('div'));
  const request = {
    query: query,
    fields: ['name', 'geometry', 'formatted_address'],
  };

  return new Promise((resolve, reject) => {
    service.textSearch(request, (results, status) => {
      if (status === google.maps.places.PlacesServiceStatus.OK) {
        resolve(results);
      } else {
        console.error("Places API error:", status);
        reject(status);
      }
    });
  });
};

// Function to fetch data from the API using promises
const fetchData = (controller, command, params, options = {}) => {
  return initializeToken()
    .then(() => RetriveDomainName())
    .then(() => {
      console.log(command + " request_API", Domain_Name + controller + "/" + command + JSON.stringify(params));
      return axios.post(Domain_Name + controller + "/" + command, params, {
        headers: {
          'Authorization': `Bearer ${globalToken}`,
        }
      });
    })
    .then(response => {
      if (response.status === 200) {
        console.log("response = ", command + " " + JSON.stringify(response.data));
      }
      return handleApiResponse(response, options);
    })
    .catch(error => handleApiError(error, options));
};

const getCountryGoogleKey = async () => {
  try {
    const postData = {
      mob_platform: Capacitor.getPlatform()
    };

    console.log("display", postData);
    const response = await fetchData("getGoogleAPI", "getGoogleAPI", postData, { showEmptyToast: false });

    if (response.status === 200) {
      const responseJson = response.data;
      getGoogleMapKey.value = await responseJson.GoogleMapKey;
      await storage.set('GoogleMapKey', getGoogleMapKey.value + "");
      await loadGoogleMaps();
    }
  } catch (error) {
    console.error("Error fetching data:", error.response?.status + " " + error);
    throw error;
  }
};

export { Domain_Name, ReqGetDoaminName, ReqLogin_withoutTok, fetchData, getPlaceApi, getCountryGoogleKey, getApiStatusMessage };
