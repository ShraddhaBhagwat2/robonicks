import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// API Base URL - Change this once to update all API calls
const API_BASE_URL = 'http://127.0.0.1:8000';


const LOCATION_DATA: { [key: string]: string[] } = {
  "Andhra Pradesh": [
    "Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Rajahmundry",
    "Tirupati", "Kakinada", "Kadapa", "Anantapur", "Vizianagaram", "Eluru",
    "Ongole", "Nandyal", "Machilipatnam", "Adoni", "Tenali", "Proddatur", "Chittoor"
  ],
  "Arunachal Pradesh": [
    "Itanagar", "Tawang", "Pasighat", "Ziro", "Bomdila", "Roing", "Tezu", "Naharlagun"
  ],
  "Assam": [
    "Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon", "Tinsukia", "Tezpur",
    "Bongaigaon", "Diphu", "Dhubri", "North Lakhimpur", "Karimganj", "Goalpara"
  ],
  "Bihar": [
    "Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga", "Bihar Sharif",
    "Arrah", "Begusarai", "Katihar", "Munger", "Chhapra", "Danapur", "Saharsa", "Hajipur",
    "Sasaram", "Dehri", "Siwan", "Motihari", "Nawada", "Bagaha", "Buxar", "Kishanganj"
  ],
  "Chhattisgarh": [
    "Raipur", "Bhilai", "Bilaspur", "Korba", "Rajnandgaon", "Raigarh", "Jagdalpur",
    "Ambikapur", "Dhamtari", "Chirmiri", "Bhatapara", "Durg"
  ],
  "Goa": [
    "Panaji", "Vasco da Gama", "Margao", "Mapusa", "Ponda", "Bicholim", "Curchorem"
  ],
  "Gujarat": [
    "Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Junagadh",
    "Gandhinagar", "Gandhidham", "Anand", "Navsari", "Morbi", "Nadiad", "Surendranagar",
    "Bharuch", "Mehsana", "Bhuj", "Porbandar", "Palanpur", "Valsad", "Vapi", "Gondal",
    "Veraval", "Godhra", "Patan"
  ],
  "Haryana": [
    "Faridabad", "Gurugram", "Panipat", "Ambala", "Yamunanagar", "Rohtak", "Hisar",
    "Karnal", "Sonipat", "Panchkula", "Bhiwani", "Sirsa", "Bahadurgarh", "Jind",
    "Thanesar", "Kaithal", "Rewari", "Palwal"
  ],
  "Himachal Pradesh": [
    "Shimla", "Dharamshala", "Solan", "Mandi", "Palampur", "Baddi", "Nahan",
    "Paonta Sahib", "Sundarnagar", "Chamba", "Una", "Kullu", "Hamirpur", "Bilaspur"
  ],
  "Jharkhand": [
    "Jamshedpur", "Dhanbad", "Ranchi", "Bokaro Steel City", "Deoghar", "Phusro",
    "Hazaribagh", "Giridih", "Ramgarh", "Medininagar", "Chirkunda"
  ],
  "Karnataka": [
    "Bengaluru", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi", "Kalaburagi",
    "Davanagere", "Ballari", "Vijayapura", "Shivamogga", "Tumakuru", "Raichur",
    "Bidar", "Hospet", "Gadag-Betigeri", "Robertsonpet", "Hassan", "Bhadravati",
    "Chitradurga", "Udupi", "Kolar", "Mandya", "Chikkamagaluru"
  ],
  "Kerala": [
    "Thiruvananthapuram", "Kochi", "Kozhikode", "Kollam", "Thrissur", "Alappuzha",
    "Palakkad", "Malappuram", "Manjeri", "Thalassery", "Ponnani", "Vatakara",
    "Kanhangad", "Payyanur", "Koyilandy"
  ],
  "Madhya Pradesh": [
    "Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Dewas", "Satna",
    "Ratlam", "Rewa", "Murwara", "Singrauli", "Burhanpur", "Khandwa", "Bhind",
    "Chhindwara", "Guna", "Shivpuri", "Vidisha", "Chhatarpur", "Damoh", "Mandsaur"
  ],
  "Maharashtra": [
    "Mumbai", "Pune", "Nagpur", "Thane", "Pimpri-Chinchwad", "Nashik", "Kalyan-Dombivali",
    "Vasai-Virar", "Aurangabad", "Navi Mumbai", "Solapur", "Mira-Bhayandar", "Bhiwandi",
    "Jalgaon", "Amravati", "Nanded", "Kolhapur", "Akola", "Ulhasnagar", "Sangli-Miraj-Kupwad",
    "Malegaon", "Jalna", "Latur", "Dhule", "Ahmednagar", "Chandrapur", "Parbhani",
    "Ichalkaranji", "Ambarnath", "Bhusawal", "Panvel", "Beed", "Gondia", "Satara",
    "Yavatmal", "Achalpur"
  ],
  "Manipur": [
    "Imphal", "Thoubal", "Kakching", "Lilong", "Mayang Imphal", "Bishnupur", "Churachandpur"
  ],
  "Meghalaya": [
    "Shillong", "Tura", "Jowai", "Nongpoh", "Williamnagar", "Baghmara"
  ],
  "Mizoram": [
    "Aizawl", "Lunglei", "Saiha", "Champhai", "Kolasib", "Serchhip"
  ],
  "Nagaland": [
    "Dimapur", "Kohima", "Mokokchung", "Tuensang", "Wokha", "Zunheboto"
  ],
  "Odisha": [
    "Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur", "Puri", "Balasore",
    "Bhadrak", "Baripada", "Jharsuguda", "Jeypore", "Bargarh", "Rayagada"
  ],
  "Punjab": [
    "Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Hoshiarpur", "Mohali",
    "Batala", "Pathankot", "Moga", "Abohar", "Malerkotla", "Khanna", "Phagwara",
    "Muktsar", "Barnala", "Rajpura", "Firozpur", "Kapurthala"
  ],
  "Rajasthan": [
    "Jaipur", "Jodhpur", "Kota", "Bikaner", "Ajmer", "Udaipur", "Bhilwara", "Alwar",
    "Bharatpur", "Sri Ganganagar", "Sikar", "Pali", "Tonk", "Kishangarh", "Beawar",
    "Hanumangarh", "Dholpur", "Sawai Madhopur", "Churu", "Gangapur", "Jhunjhunu",
    "Baran", "Chittorgarh", "Makrana", "Nagaur", "Banswara"
  ],
  "Sikkim": [
    "Gangtok", "Namchi", "Gyalshing", "Mangan", "Singtam", "Rangpo"
  ],
  "Tamil Nadu": [
    "Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Tiruppur", "Salem",
    "Erode", "Tirunelveli", "Vellore", "Thoothukkudi", "Dindigul", "Thanjavur",
    "Ranipet", "Sivakasi", "Karur", "Udhagamandalam", "Hosur", "Nagercoil",
    "Kanchipuram", "Kumarapalayam", "Karaikudi", "Neyveli", "Cuddalore", "Kumbakonam",
    "Tiruvannamalai", "Pollachi"
  ],
  "Telangana": [
    "Hyderabad", "Warangal", "Nizamabad", "Khammam", "Karimnagar", "Ramagundam",
    "Mahbubnagar", "Nalgonda", "Adilabad", "Suryapet", "Miryalaguda", "Jagtial",
    "Mancherial", "Kothagudem"
  ],
  "Tripura": [
    "Agartala", "Dharmanagar", "Udaipur", "Kailasahar", "Bishalgarh", "Teliamura",
    "Khowai", "Belonia"
  ],
  "Uttar Pradesh": [
    "Lucknow", "Kanpur", "Ghaziabad", "Agra", "Meerut", "Varanasi", "Prayagraj",
    "Bareilly", "Aligarh", "Moradabad", "Saharanpur", "Gorakhpur", "Noida", "Firozabad",
    "Jhansi", "Muzaffarnagar", "Mathura", "Ayodhya", "Rampur", "Shahjahanpur",
    "Farrukhabad", "Maunath Bhanjan", "Hapur", "Etawah", "Mirzapur", "Bulandshahr",
    "Sambhal", "Amroha", "Hardoi", "Fatehpur", "Raebareli", "Orai", "Sitapur",
    "Bahraich", "Modinagar", "Unnao", "Jaunpur"
  ],
  "Uttarakhand": [
    "Dehradun", "Haridwar", "Roorkee", "Haldwani", "Rudrapur", "Kashipur", "Rishikesh",
    "Nainital", "Srinagar", "Pithoragarh", "Ramnagar", "Kichha", "Manglaur"
  ],
  "West Bengal": [
    "Kolkata", "Howrah", "Asansol", "Siliguri", "Durgapur", "Bardhaman", "Malda",
    "Baharampur", "Habra", "Kharagpur", "Shantipur", "Dankuni", "Dhulian", "Ranaghat",
    "Haldia", "Raiganj", "Krishnanagar", "Nabadwip", "Midnapore", "Balurghat",
    "Basirhat", "Bankura", "Chakdaha", "Darjeeling", "Alipurduar", "Purulia",
    "Jangipur", "Bangaon", "Cooch Behar"
  ],
  "Andaman and Nicobar Islands": ["Port Blair"],
  "Chandigarh": ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Diu", "Silvassa"],
  "Delhi": ["New Delhi", "Delhi", "Narela", "Bawana", "Alipur"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Kathua", "Sopore", "Udhampur"],
  "Ladakh": ["Leh", "Kargil"],
  "Lakshadweep": ["Kavaratti", "Minicoy"],
  "Puducherry": ["Puducherry", "Karaikal", "Mahe", "Yanam"]
}
// Types
// Types
interface DistributorFormData {
  name: string;
  email: string;
  mobile: string;
  address1: string;
  address2: string;
  country: string; // NEW
  state: string;   // NEW
  city: string;    // NEW
  pin: string;
}

interface Distributor {
  id: number;
  name: string;
  email: string;
  mobile: string;
  code: string;
  address1: string;
  address2: string;
  country: string; // NEW
  state: string;   // NEW
  city: string;    // NEW
  pin: string;
}

// Define search type options
type SearchType = 'code' | 'name' | 'dropdown';

const DistributorRegistration: React.FC = () => {
  const navigate = useNavigate();
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditSearchPopup, setShowEditSearchPopup] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [searchType, setSearchType] = useState<SearchType>('code');
  const [searchValue, setSearchValue] = useState('');
  const [searchResults, setSearchResults] = useState<Distributor[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [formData, setFormData] = useState<DistributorFormData>({
    name: '',
    email: '',
    mobile: '',
    address1: '',
    address2: '',
    country: 'India', // Locked to India
    state: '',
    city: '',
    pin: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [editingDistributor, setEditingDistributor] = useState<Distributor | null>(null);
  const [listSearchTerm, setListSearchTerm] = useState('');
  const [selectedDistributor, setSelectedDistributor] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

  // Get auth token
  const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  // Fetch distributors list
  const fetchDistributors = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_BASE_URL}/dis/distributors`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDistributors(response.data);
    } catch (error: any) {
      console.error('Error fetching distributors:', error);
      const errorMessage = formatErrorMessage(error, 'Failed to load distributors list');
      showError(errorMessage);
    }
  };

  useEffect(() => {
    fetchDistributors();
  }, []);

  // Normalize API error payloads into user-friendly strings
  const formatErrorMessage = (error: any, fallback = 'An error occurred. Please try again.'): string => {
    const detail = error?.response?.data?.detail;

    // FastAPI-style validation errors (422) often return an array of detail objects
    if (Array.isArray(detail)) {
      const messages = detail
        .map((d: any) => d?.msg || d?.detail || (typeof d === 'string' ? d : JSON.stringify(d)))
        .filter(Boolean);
      if (messages.length) return messages.join('; ');
    }

    // If detail is a plain string, use it
    if (typeof detail === 'string') {
      return detail;
    }

    // For any other object detail, stringify to avoid React rendering errors
    if (detail && typeof detail === 'object') {
      return JSON.stringify(detail);
    }

    // Fall back to a generic error message or Axios message
    if (error?.message) return error.message;
    return fallback;
  };

  // Show error popup at top of screen
  const showError = (message: string) => {
    setError(message);
    setTimeout(() => {
      setError('');
    }, 5000);
  };

  // Show success popup at top of screen
  const showSuccess = (message: string) => {
    setSuccess(message);
    setTimeout(() => {
      setSuccess('');
    }, 3000);
  };

  // Validate numeric fields
  const validateNumericField = (fieldName: string, value: string): string => {
    if (!value) return '';

    // Check if value contains only numbers
    if (!/^\d+$/.test(value)) {
      return `${fieldName} must contain only numbers`;
    }

    // Additional validation for mobile number length
    if (fieldName === 'Mobile Number' && value.length !== 10) {
      return 'Mobile number must be exactly 10 digits';
    }

    // Additional validation for PIN code length
    if (fieldName === 'PIN Code' && value.length !== 6) {
      return 'PIN code must be exactly 6 digits';
    }

    return '';
  };

  // Handle input change with validation
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    // Clear field-specific error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Special validation for numeric fields
    if (name === 'mobile' || name === 'pin') {
      // Allow only numbers
      const numericValue = value.replace(/[^\d]/g, '');

      setFormData(prev => ({
        ...prev,
        [name]: numericValue
      }));

      // Validate the numeric field
      const fieldName = name === 'mobile' ? 'Mobile Number' : 'PIN Code';
      const error = validateNumericField(fieldName, numericValue);

      if (error) {
        setFieldErrors(prev => ({
          ...prev,
          [name]: error
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Filter distributors based on search term for the list
  const filteredDistributors = distributors.filter(distributor =>
    distributor.code.toLowerCase().includes(listSearchTerm.toLowerCase()) ||
    distributor.name.toLowerCase().includes(listSearchTerm.toLowerCase()) ||
    distributor.email.toLowerCase().includes(listSearchTerm.toLowerCase()) ||
    distributor.mobile.includes(listSearchTerm)
  );

  // Filter distributors for dropdown search
  const filteredDropdownDistributors = distributors.filter(distributor =>
    distributor.code.toLowerCase().includes(selectedDistributor.toLowerCase()) ||
    distributor.name.toLowerCase().includes(selectedDistributor.toLowerCase())
  );

  const handleAddNew = () => {
    setShowAddForm(true);
    setError('');
    setSuccess('');
    setFieldErrors({});
  };

  const handleEdit = () => {
    setShowEditSearchPopup(true);
    setError('');
    setSuccess('');
    setSearchValue('');
    setSelectedDistributor('');
    setSearchResults([]);
    setShowSearchResults(false);
    setShowDropdown(false);
    setFieldErrors({});
  };
  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      state: e.target.value,
      city: '' // Reset city when state changes
    }));
  };
  const handleSearchTypeChange = (type: SearchType) => {
    setSearchType(type);
    setSearchValue('');
    setSelectedDistributor('');
    setSearchResults([]);
    setShowSearchResults(false);
    setShowDropdown(type === 'dropdown');
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (searchType === 'dropdown' && !selectedDistributor) {
      showError('Please select a distributor from the dropdown');
      return;
    }

    if ((searchType === 'code' || searchType === 'name') && !searchValue.trim()) {
      showError(`Please enter a ${searchType === 'code' ? 'distributor code' : 'distributor name'}`);
      return;
    }

    setIsLoading(true);
    setError('');
    setSearchResults([]);
    setShowSearchResults(false);

    try {
      const token = getAuthToken();
      let url = '';

      if (searchType === 'code') {
        url = `${API_BASE_URL}/dis/dist/${searchValue.toUpperCase()}`;
        const response = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const distributorData = response.data;
        setSearchResults([distributorData]);
        setShowSearchResults(true);
      } else if (searchType === 'name') {
        url = `${API_BASE_URL}/dis/dist/name/${encodeURIComponent(searchValue)}`;
        const response = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` }
        });

        setSearchResults(response.data);
        setShowSearchResults(true);
      } else if (searchType === 'dropdown') {
        const selected = distributors.find(d =>
          d.code === selectedDistributor.split(' - ')[0] || d.name === selectedDistributor.split(' - ')[1]
        );
        if (selected) {
          setSearchResults([selected]);
          setShowSearchResults(true);
        }
      }
    } catch (error: any) {
      console.error('Search error:', error);
      let errorMessage = 'Failed to search distributors. Please try again.';

      if (error.response) {
        if (error.response.status === 404) {
          errorMessage = 'No distributors found. Please check your search criteria.';
        } else if (error.response.status === 403) {
          errorMessage = 'You do not have permission to access distributor data.';
        } else if (error.response.status === 400) {
          errorMessage = error.response.data.detail || 'Invalid search request.';
        } else {
          errorMessage = formatErrorMessage(error, errorMessage);
        }
      } else if (error.request) {
        errorMessage = 'Network error. Please check your connection and try again.';
      } else {
        errorMessage = formatErrorMessage(error, errorMessage);
      }

      showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectDistributor = (distributor: Distributor) => {
    setEditingDistributor(distributor);
    setFormData({
      name: distributor.name,
      email: distributor.email,
      mobile: distributor.mobile?.toString() || '',
      address1: distributor.address1 || '',
      address2: distributor.address2 || '',
      country: distributor.country || 'India',
      state: distributor.state || '',
      city: distributor.city || '',
      pin: distributor.pin?.toString() || ''
    });
    setShowEditSearchPopup(false);
    setShowEditForm(true);
    setSearchResults([]);
    setShowSearchResults(false);
    setFieldErrors({});
  };

  const handleDropdownSelect = (distributor: Distributor) => {
    setSelectedDistributor(`${distributor.code} - ${distributor.name}`);
    setShowDropdown(false);

    setSearchType('dropdown');
    setSearchResults([distributor]);
    setShowSearchResults(true);
  };

  const handleDropdownItemClick = (distributor: Distributor) => {
    setEditingDistributor(distributor);
    setFormData({
      name: distributor.name,
      email: distributor.email,
      mobile: distributor.mobile?.toString() || '',
      address1: distributor.address1 || '',
      address2: distributor.address2 || '',
      country: distributor.country || 'India',
      state: distributor.state || '',
      city: distributor.city || '',
      pin: distributor.pin?.toString() || ''

    });
    setShowEditSearchPopup(false);
    setShowEditForm(true);
    setSearchResults([]);
    setShowSearchResults(false);
    setShowDropdown(false);
    setFieldErrors({});
  };

  // Validate form before submission
  const validateForm = (): boolean => {
    const errors: { [key: string]: string } = {};
    const mobileStr = formData.mobile !== undefined && formData.mobile !== null ? formData.mobile.toString() : '';
    const pinStr = formData.pin !== undefined && formData.pin !== null ? formData.pin.toString() : '';

    // Validate mobile number
    const mobileError = validateNumericField('Mobile Number', mobileStr);
    if (mobileError) {
      errors.mobile = mobileError;
    }

    // Validate PIN code
    const pinError = validateNumericField('PIN Code', pinStr);
    if (pinError) {
      errors.pin = pinError;
    }

    // Check required fields
    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    }
    if (!mobileStr.trim()) {
      errors.mobile = 'Mobile number is required';
    }
    if (!formData.address1.trim()) {
      errors.address1 = 'Address line 1 is required';
    }
    if (!pinStr.trim()) {
      errors.pin = 'PIN code is required';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent, isEdit: boolean) => {
    e.preventDefault();

    // Validate form before submission
    if (!validateForm()) {
      showError('Please fix the validation errors before submitting');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = getAuthToken();
      const payload = {
        ...formData,
        mobile: formData.mobile?.toString() ?? '',
        pin: formData.pin?.toString() ?? ''
      };

      if (isEdit && editingDistributor) {
        await axios.put(
          `${API_BASE_URL}/dis/dist/${editingDistributor.code}`,
          payload,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        showSuccess('Distributor updated successfully!');
      } else {
        const response = await axios.post(
          `${API_BASE_URL}/dis/dist`,
          payload,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        showSuccess(`Distributor created successfully! Code: ${response.data.code}`);
      }

      setFormData({
        name: '',
        email: '',
        mobile: '',
        address1: '',
        address2: '',

        country: 'India',
        state: '',
        city: '',
        pin: ''
      });
      fetchDistributors();

      setTimeout(() => {
        setShowAddForm(false);
        setShowEditForm(false);
        setEditingDistributor(null);
        setSearchValue('');
        setSelectedDistributor('');
        setFieldErrors({});
      }, 2000);

    } catch (error: any) {
      console.error('Form submission error:', error);
      let errorMessage = 'An error occurred. Please try again.';

      if (error.response) {
        if (error.response.status === 400) {
          errorMessage = error.response.data.detail || 'Validation error. Please check your input.';
        } else if (error.response.status === 403) {
          errorMessage = 'Permission denied. Only superadmin can perform this action.';
        } else if (error.response.status === 404) {
          errorMessage = 'Distributor not found.';
        } else if (error.response.status === 409) {
          errorMessage = error.response.data.detail || 'A distributor with this email already exists.';
        } else {
          errorMessage = formatErrorMessage(error, errorMessage);
        }
      } else if (error.request) {
        errorMessage = 'Network error. Please check your connection and try again.';
      } else {
        errorMessage = formatErrorMessage(error, errorMessage);
      }

      showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteDistributor = async (distributorCode: string, distributorName: string) => {
    if (!window.confirm(`Are you sure you want to delete distributor "${distributorName}" (${distributorCode})?`)) {
      return;
    }

    try {
      const token = getAuthToken();
      await axios.delete(`${API_BASE_URL}/dis/dist/del/${distributorCode}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showSuccess(`Distributor ${distributorCode} deleted successfully!`);
      fetchDistributors();
    } catch (error: any) {
      console.error('Delete error:', error);
      let errorMessage = 'Failed to delete distributor.';

      if (error.response) {
        if (error.response.status === 404) {
          errorMessage = 'Distributor not found. It may have been already deleted.';
        } else if (error.response.status === 403) {
          errorMessage = 'Permission denied. Only superadmin can delete distributors.';
        } else {
          errorMessage = formatErrorMessage(error, errorMessage);
        }
      } else if (error.request) {
        errorMessage = 'Network error. Please check your connection and try again.';
      } else {
        errorMessage = formatErrorMessage(error, errorMessage);
      }

      showError(errorMessage);
    }
  };

  const resetForms = () => {
    setShowAddForm(false);
    setShowEditSearchPopup(false);
    setShowEditForm(false);
    setSearchValue('');
    setSelectedDistributor('');
    setSearchResults([]);
    setShowSearchResults(false);
    setShowDropdown(false);
    setFormData({
      name: '',
      email: '',
      mobile: '',
      address1: '',
      address2: '',
      country: 'India',
      state: '',
      city: '',
      pin: ''
    });
    setEditingDistributor(null);
    setError('');
    setFieldErrors({});
  };

  const handleBackToIvd = () => {
    navigate('/server');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      {/* Top Screen Error Popup */}
      {error && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[100] w-full max-w-md">
          <div className="bg-red-500 bg-opacity-20 border border-red-500 border-opacity-30 rounded-2xl shadow-2xl p-4 flex items-center backdrop-blur-sm">
            <svg className="w-5 h-5 text-red-400 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-red-300 font-medium flex-1">{error}</span>
            <button
              onClick={() => setError('')}
              className="text-red-400 hover:text-red-300 ml-3 flex-shrink-0 transition duration-200"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Top Screen Success Popup */}
      {success && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[100] w-full max-w-md">
          <div className="bg-emerald-500 bg-opacity-20 border border-emerald-500 border-opacity-30 rounded-2xl shadow-2xl p-4 flex items-center backdrop-blur-sm">
            <svg className="w-5 h-5 text-emerald-400 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-emerald-300 font-medium flex-1">{success}</span>
            <button
              onClick={() => setSuccess('')}
              className="text-emerald-400 hover:text-emerald-300 ml-3 flex-shrink-0 transition duration-200"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-6">
          <div className="flex items-center">
            <button
              onClick={handleBackToIvd}
              className="flex items-center text-slate-300 hover:text-white transition duration-300 font-medium bg-slate-800 bg-opacity-50 px-6 py-3 rounded-2xl shadow-lg hover:bg-slate-700 hover:shadow-xl backdrop-blur-sm border border-slate-700"
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to IVD Server
            </button>
          </div>

          <div className="text-center lg:text-left">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Distributor Management
            </h1>
            <p className="text-slate-400 text-lg">Manage distributor accounts and registrations</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleEdit}
              className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white px-6 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-900 transition duration-300 font-medium shadow-lg hover:shadow-xl flex items-center transform hover:scale-105"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit Distributor
            </button>
            <button
              onClick={handleAddNew}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white px-6 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-slate-900 transition duration-300 font-medium shadow-lg hover:shadow-xl flex items-center transform hover:scale-105"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add New
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-slate-800 bg-opacity-50 rounded-3xl p-6 shadow-2xl backdrop-blur-sm border border-slate-700 transform hover:scale-105 transition duration-300">
            <div className="flex items-center">
              <div className="bg-cyan-500 bg-opacity-20 p-3 rounded-2xl border border-cyan-500 border-opacity-30">
                <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-400">Total Distributors</p>
                <p className="text-2xl font-bold text-white">{distributors.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-800 bg-opacity-50 rounded-3xl p-6 shadow-2xl backdrop-blur-sm border border-slate-700 transform hover:scale-105 transition duration-300">
            <div className="flex items-center">
              <div className="bg-emerald-500 bg-opacity-20 p-3 rounded-2xl border border-emerald-500 border-opacity-30">
                <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-400">Active</p>
                <p className="text-2xl font-bold text-white">{distributors.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-800 bg-opacity-50 rounded-3xl p-6 shadow-2xl backdrop-blur-sm border border-slate-700 transform hover:scale-105 transition duration-300">
            <div className="flex items-center">
              <div className="bg-purple-500 bg-opacity-20 p-3 rounded-2xl border border-purple-500 border-opacity-30">
                <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-400">This Month</p>
                <p className="text-2xl font-bold text-white">+{distributors.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Search Popup */}
        {showEditSearchPopup && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-slate-800 bg-opacity-90 rounded-3xl shadow-2xl p-8 max-w-2xl w-full transform transition-all duration-300 scale-95 hover:scale-100 backdrop-blur-sm border border-slate-700">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-white">Find Distributor</h2>
                <p className="text-slate-400 mt-2">Search by code, name, or select from dropdown</p>
              </div>

              {/* Search Type Toggle */}
              <div className="flex mb-6 bg-slate-700 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => handleSearchTypeChange('code')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition duration-200 ${searchType === 'code'
                      ? 'bg-slate-600 text-emerald-400 shadow-sm border border-emerald-500 border-opacity-30'
                      : 'text-slate-300 hover:text-white'
                    }`}
                >
                  Search by Code
                </button>
                <button
                  type="button"
                  onClick={() => handleSearchTypeChange('name')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition duration-200 ${searchType === 'name'
                      ? 'bg-slate-600 text-emerald-400 shadow-sm border border-emerald-500 border-opacity-30'
                      : 'text-slate-300 hover:text-white'
                    }`}
                >
                  Search by Name
                </button>
                <button
                  type="button"
                  onClick={() => handleSearchTypeChange('dropdown')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition duration-200 ${searchType === 'dropdown'
                      ? 'bg-slate-600 text-emerald-400 shadow-sm border border-emerald-500 border-opacity-30'
                      : 'text-slate-300 hover:text-white'
                    }`}
                >
                  Select from List
                </button>
              </div>

              <form onSubmit={handleSearchSubmit}>
                <div className="mb-6">
                  <label htmlFor="searchValue" className="block text-sm font-medium text-slate-300 mb-3">
                    {searchType === 'code'
                      ? 'Distributor Code *'
                      : searchType === 'name'
                        ? 'Distributor Name *'
                        : 'Select Distributor *'}
                  </label>

                  {searchType === 'dropdown' ? (
                    <div className="relative">
                      <input
                        type="text"
                        value={selectedDistributor}
                        onChange={(e) => {
                          setSelectedDistributor(e.target.value);
                          setShowDropdown(true);
                        }}
                        onFocus={() => setShowDropdown(true)}
                        className="w-full px-4 py-4 bg-slate-700 border-2 border-slate-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition duration-300 text-white placeholder-slate-400"
                        placeholder="Type to search distributors..."
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                        <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>

                      {showDropdown && filteredDropdownDistributors.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-slate-700 border border-slate-600 rounded-2xl shadow-2xl max-h-60 overflow-y-auto backdrop-blur-sm">
                          {filteredDropdownDistributors.map((distributor) => (
                            <div
                              key={distributor.code}
                              className="px-4 py-3 hover:bg-slate-600 cursor-pointer border-b border-slate-600 last:border-b-0 transition duration-150"
                              onClick={() => {
                                handleDropdownSelect(distributor);
                                handleDropdownItemClick(distributor);
                              }}
                            >
                              <div className="flex justify-between items-center">
                                <span className="font-medium text-white">{distributor.name}</span>
                                <span className="text-sm bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-2 py-1 rounded-full">
                                  {distributor.code}
                                </span>
                              </div>
                              <p className="text-sm text-slate-300 mt-1">{distributor.email}</p>
                              <p className="text-xs text-slate-400 mt-1">{distributor.mobile}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="relative">
                      <input
                        type="text"
                        id="searchValue"
                        value={searchValue}
                        onChange={(e) => setSearchValue(searchType === 'code' ? e.target.value.toUpperCase() : e.target.value)}
                        required
                        className="w-full px-4 py-4 bg-slate-700 border-2 border-slate-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition duration-300 text-white placeholder-slate-400"
                        placeholder={searchType === 'code' ? "D0001" : "Enter distributor name"}
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                        <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                    </div>
                  )}

                  <p className="text-sm text-slate-400 mt-2">
                    {searchType === 'code'
                      ? "Enter the unique distributor code (e.g., D0001, D0002)"
                      : searchType === 'name'
                        ? "Enter full or partial distributor name (case insensitive)"
                        : "Select a distributor from the dropdown list"}
                  </p>
                </div>

                {/* Search Results */}
                {showSearchResults && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-white mb-3">
                      Search Results ({searchResults.length})
                    </h3>
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {searchResults.map((distributor) => (
                        <div
                          key={distributor.code}
                          className="bg-gradient-to-r from-slate-700 to-slate-600 border border-emerald-500 border-opacity-30 rounded-2xl p-4 hover:from-emerald-500 hover:to-emerald-600 hover:bg-opacity-20 transition duration-200 cursor-pointer transform hover:scale-105"
                          onClick={() => handleSelectDistributor(distributor)}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-white">{distributor.name}</span>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-cyan-500 to-blue-600 text-white">
                                  {distributor.code}
                                </span>
                              </div>
                              <p className="text-sm text-slate-300 mt-1">{distributor.email}</p>
                              <p className="text-sm text-slate-300">{distributor.mobile}</p>
                              <p className="text-xs text-slate-400 mt-1">
                                {distributor.address1}, {distributor.pin}
                              </p>
                            </div>
                            <svg className="w-5 h-5 text-emerald-400 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={resetForms}
                    className="flex-1 bg-gradient-to-r from-slate-600 to-slate-700 text-white py-3 px-4 rounded-2xl hover:from-slate-700 hover:to-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 transition duration-300 font-medium shadow-lg transform hover:scale-105"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading ||
                      (searchType === 'code' && !searchValue.trim()) ||
                      (searchType === 'name' && !searchValue.trim()) ||
                      (searchType === 'dropdown' && !selectedDistributor)
                    }
                    className="flex-1 bg-gradient-to-r from-emerald-500 to-green-600 text-white py-3 px-4 rounded-2xl hover:from-emerald-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition duration-300 font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 disabled:hover:scale-100"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Searching...
                      </div>
                    ) : (
                      'Search Distributor'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Add/Edit Form */}
        {(showAddForm || showEditForm) && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-slate-800 bg-opacity-90 rounded-3xl shadow-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-95 hover:scale-100 backdrop-blur-sm border border-slate-700">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-white">
                    {showAddForm ? 'Add New Distributor' : `Edit Distributor - ${editingDistributor?.code}`}
                  </h2>
                  <p className="text-slate-400 mt-1">
                    {showAddForm ? 'Create a new distributor account' : 'Update distributor information'}
                  </p>
                </div>
                <button
                  onClick={resetForms}
                  className="text-slate-400 hover:text-slate-300 transition duration-200 p-2 hover:bg-slate-700 rounded-lg"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={(e) => handleFormSubmit(e, showEditForm)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="name" className="block text-sm font-medium text-slate-300">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 bg-slate-700 border-2 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-300 text-white placeholder-slate-400 ${fieldErrors.name ? 'border-red-500' : 'border-slate-600'
                        }`}
                      placeholder="Enter full name"
                    />
                    {fieldErrors.name && (
                      <p className="text-red-400 text-sm mt-1 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-sm font-medium text-slate-300">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 bg-slate-700 border-2 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-300 text-white placeholder-slate-400 ${fieldErrors.email ? 'border-red-500' : 'border-slate-600'
                        }`}
                      placeholder="Enter email address"
                    />
                    {fieldErrors.email && (
                      <p className="text-red-400 text-sm mt-1 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="mobile" className="block text-sm font-medium text-slate-300">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      id="mobile"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleInputChange}
                      required
                      maxLength={10}
                      className={`w-full px-4 py-3 bg-slate-700 border-2 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-300 text-white placeholder-slate-400 ${fieldErrors.mobile ? 'border-red-500' : 'border-slate-600'
                        }`}
                      placeholder="Enter 10-digit mobile number"
                    />
                    {fieldErrors.mobile && (
                      <p className="text-red-400 text-sm mt-1 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {fieldErrors.mobile}
                      </p>
                    )}
                    <p className="text-slate-400 text-xs">
                      Only numbers allowed. Must be exactly 10 digits.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-300">
                    Address Details *
                  </label>

                  {/* Line 1: Street / Shop */}
                  <input
                    type="text"
                    name="address1"
                    value={formData.address1}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-slate-700 border-2 border-slate-600 rounded-t-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white placeholder-slate-400 mb-1"
                    placeholder="Shop No / Building Name / Street"
                  />

                  {/* Line 2: Area */}
                  <input
                    type="text"
                    name="address2"
                    value={formData.address2}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-slate-700 border-2 border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white placeholder-slate-400 mb-2"
                    placeholder="Area / Landmark (Optional)"
                  />

                  {/* DROPDOWNS ROW */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">

                    {/* 1. Country (Read Only - Locked to India) */}
                    <div className="relative">
                      <input
                        type="text"
                        value="India"
                        readOnly
                        className="w-full px-4 py-3 bg-slate-800 border-2 border-slate-600 text-slate-400 cursor-not-allowed rounded-bl-2xl md:rounded-bl-none font-medium"
                      />
                    </div>

                    {/* 2. State Dropdown */}
                    <div className="relative">
                      <select
                        name="state"
                        value={formData.state}
                        onChange={handleStateChange}
                        required
                        className="w-full px-4 py-3 bg-slate-700 border-2 border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white appearance-none cursor-pointer hover:bg-slate-600 transition-colors"
                      >
                        <option value="">Select State</option>
                        {Object.keys(LOCATION_DATA).map(state => (
                          <option key={state} value={state}>{state}</option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-slate-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                      </div>
                    </div>

                    {/* 3. City Dropdown */}
                    <div className="relative">
                      <select
                        name="city"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        required
                        disabled={!formData.state} // Disable if no state selected
                        className={`w-full px-4 py-3 border-2 border-slate-600 rounded-br-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white appearance-none transition-colors ${!formData.state ? 'bg-slate-800 cursor-not-allowed text-slate-500' : 'bg-slate-700 cursor-pointer hover:bg-slate-600'
                          }`}
                      >
                        <option value="">Select City</option>
                        {formData.state && LOCATION_DATA[formData.state]?.map(city => (
                          <option key={city} value={city}>{city}</option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-slate-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="pin" className="block text-sm font-medium text-slate-300">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    id="pin"
                    name="pin"
                    value={formData.pin}
                    onChange={handleInputChange}
                    required
                    maxLength={6}
                    className={`w-full px-4 py-3 bg-slate-700 border-2 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-300 text-white placeholder-slate-400 ${fieldErrors.pin ? 'border-red-500' : 'border-slate-600'
                      }`}
                    placeholder="Enter 6-digit PIN code"
                  />
                  {fieldErrors.pin && (
                    <p className="text-red-400 text-sm mt-1 flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {fieldErrors.pin}
                    </p>
                  )}
                  <p className="text-slate-400 text-xs">
                    Only numbers allowed. Must be exactly 6 digits.
                  </p>
                </div>

                <div className="flex space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={resetForms}
                    className="flex-1 bg-gradient-to-r from-slate-600 to-slate-700 text-white py-4 px-6 rounded-2xl hover:from-slate-700 hover:to-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 transition duration-300 font-medium shadow-lg transform hover:scale-105"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-4 px-6 rounded-2xl hover:from-cyan-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 transition duration-300 font-medium shadow-lg disabled:opacity-50 transform hover:scale-105 disabled:hover:scale-100"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </div>
                    ) : (
                      showAddForm ? 'Create Distributor' : 'Update Distributor'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Distributors List */}
        <div className="bg-slate-800 bg-opacity-50 rounded-3xl shadow-2xl p-8 backdrop-blur-sm border border-slate-700">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
            <div>
              <h3 className="text-2xl font-bold text-white">All Distributors</h3>
              <p className="text-slate-400 mt-1">Manage all registered distributors</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <div className="relative flex-1 sm:w-64">
                <input
                  type="text"
                  placeholder="Search distributors..."
                  value={listSearchTerm}
                  onChange={(e) => setListSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 pl-10 bg-slate-700 border-2 border-slate-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-300 text-white placeholder-slate-400"
                />
                <svg className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>

          {filteredDistributors.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-slate-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <p className="text-slate-400 text-lg">No distributors found</p>
              <p className="text-slate-500 mt-2">Get started by adding your first distributor</p>
              <button
                onClick={handleAddNew}
                className="mt-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-2 rounded-2xl hover:from-cyan-600 hover:to-blue-700 transition duration-300 font-medium transform hover:scale-105"
              >
                Add New Distributor
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-700">
                <thead className="bg-gradient-to-r from-slate-700 to-slate-600">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Code</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Mobile</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Address</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-slate-800 bg-opacity-50 divide-y divide-slate-700">
                  {filteredDistributors.map((distributor) => (
                    <tr key={distributor.code} className="hover:bg-gradient-to-r hover:from-slate-700 hover:to-slate-600 transition duration-150">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r from-cyan-500 to-blue-600 text-white">
                          {distributor.code}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                        {distributor.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                        {distributor.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                        {distributor.mobile}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-300">
                        <div className="max-w-xs truncate" title={`${distributor.address1}, ${distributor.address2}, ${distributor.state}, ${distributor.city} - ${distributor.pin}`}>
                          {distributor.address1}, {distributor.pin}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleDeleteDistributor(distributor.code, distributor.name)}
                          className="bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-600 hover:to-rose-700 px-4 py-2 rounded-xl transition duration-300 transform hover:scale-105"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DistributorRegistration;