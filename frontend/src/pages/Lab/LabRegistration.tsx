import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// API Base URL
const API_BASE_URL = 'http://127.0.0.1:8000';

// --- LOCATION DATA (INDIA ONLY) ---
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

// --- TYPES ---
// --- TYPES ---
interface LabFormData {
  distributor_code: string;
  lab_name: string;
  email: string;
  mobile: string;
  address: string;
  country: string;
  state: string;
  city: string;
  pin: string;
}

interface LabData {
  id: number;
  lab_name: string;
  email: string;
  mobile: string;
  distributor_code: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  status: string; // 'PENDING' or 'COMPLETED'
  created_at?: string; 
}

interface DistributorOption {
  code: string;
  name: string;
}

type SearchType = 'code' | 'name' | 'dropdown';

const LabRegistration: React.FC = () => {
  const navigate = useNavigate();
  
  // UI State
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditSearchPopup, setShowEditSearchPopup] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  
  // Search State
  const [searchType, setSearchType] = useState<SearchType>('name');
  const [searchValue, setSearchValue] = useState('');
  const [listSearchTerm, setListSearchTerm] = useState('');
  const [selectedLabSearch, setSelectedLabSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchResults, setSearchResults] = useState<LabData[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Data State
  const [labs, setLabs] = useState<LabData[]>([]);
  const [distributors, setDistributors] = useState<DistributorOption[]>([]);
  const [editingLab, setEditingLab] = useState<LabData | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<LabFormData>({
    distributor_code: '',
    lab_name: '',
    email: '',
    mobile: '',
    address: '',
    country: 'India',
    state: '',
    city: '',
    pin: ''
  });

  const getAuthToken = () => localStorage.getItem('token');

  // --- FETCH DATA ---
  const fetchInitialData = async () => {
    try {
      const token = getAuthToken();
      // 1. Get Distributors
      const distRes = await axios.get(`${API_BASE_URL}/dis/distributors`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDistributors(distRes.data.map((d: any) => ({ code: d.code, name: d.name })));

      // 2. Get Labs (UPDATED ENDPOINT: /labs instead of /all-installations)
      const labRes = await axios.get(`${API_BASE_URL}/api/install/admin/labs`, { 
          headers: { Authorization: `Bearer ${token}` } 
      });
      setLabs(labRes.data);
    } catch (error) {
      console.error("Error loading data", error);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  // Auto-refresh every 5s if no forms are open
  useEffect(() => {
    const interval = setInterval(() => {
      if (!showAddForm && !showEditForm && !showEditSearchPopup) {
        fetchInitialData();
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [showAddForm, showEditForm, showEditSearchPopup]);

  // --- STATS CALCULATIONS ---
  const activeLabsCount = labs.filter(l => l.status === 'COMPLETED').length;
  const thisMonthCount = labs.filter(l => {
      if (!l.created_at) return false;
      const date = new Date(l.created_at);
      const now = new Date();
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;

  // --- HANDLERS ---
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'mobile' || name === 'pin') {
      const numVal = value.replace(/[^\d]/g, '');
      setFormData(prev => ({ ...prev, [name]: numVal }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, state: e.target.value, city: '' }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = getAuthToken();
      
      if (showEditForm && editingLab) {
          // ✅ FIX: Call the PUT endpoint with ID
          await axios.put(
            `${API_BASE_URL}/api/install/admin/lab/${editingLab.id}`, 
            formData, 
            { headers: { Authorization: `Bearer ${token}` } }
          );
          
          setLabs(prev => prev.map(l => l.id === editingLab.id ? { ...l, ...formData } : l));
          setSuccess('Lab Details Updated!');
      } else {
          // CREATE LOGIC (UPDATED ENDPOINT: /register-lab)
          await axios.post(
            `${API_BASE_URL}/api/install/admin/register-lab`,
            formData,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setSuccess('Lab Registered Successfully! Waiting for Distributor.');
      }

      fetchInitialData(); 
      setTimeout(() => {
          resetForms();
      }, 1500);

    } catch (err: any) {
      setError(err.response?.data?.detail || 'Operation Failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLab = async (id: number) => {
      if(!window.confirm("Delete this lab registration?")) return;
      try {
          const token = getAuthToken();
          // UPDATED ENDPOINT: Use ID, not machine_id
          await axios.delete(`${API_BASE_URL}/api/install/admin/lab/${id}`, {
              headers: { Authorization: `Bearer ${token}` }
          });
          setLabs(prev => prev.filter(l => l.id !== id));
      } catch (err) {
          alert("Failed to delete");
      }
  };

  // --- SEARCH HANDLERS ---
  const handleSearchTypeChange = (type: SearchType) => {
    setSearchType(type);
    setSearchValue('');
    setSelectedLabSearch('');
    setSearchResults([]);
    setShowSearchResults(false);
    setShowDropdown(type === 'dropdown');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
        let results: LabData[] = [];
        const term = searchType === 'dropdown' ? selectedLabSearch.toLowerCase() : searchValue.toLowerCase();

        if (searchType === 'name' || searchType === 'dropdown') {
            results = labs.filter(l => l.lab_name.toLowerCase().includes(term));
        } else if (searchType === 'code') {
             // Search by ID or other code if needed
             // results = labs.filter(l => String(l.id).includes(term));
        }
        setSearchResults(results);
        setShowSearchResults(true);
        setIsLoading(false);
    }, 500);
  };

  const handleSelectLabForEdit = (lab: LabData) => {
      setEditingLab(lab);
      setFormData({
          distributor_code: lab.distributor_code,
          lab_name: lab.lab_name,
          email: lab.email,
          mobile: lab.mobile,
          address: lab.address,
          country: 'India',
          state: lab.state,
          city: lab.city,
          pin: lab.pin
      });
      setShowEditSearchPopup(false);
      setShowEditForm(true);
      setSearchResults([]);
  };

  const handleDropdownItemClick = (lab: LabData) => {
      setSelectedLabSearch(`${lab.lab_name}`);
      setShowDropdown(false);
      handleSelectLabForEdit(lab);
  };

  const resetForms = () => {
    setShowAddForm(false);
    setShowEditForm(false);
    setShowEditSearchPopup(false);
    setFormData({
      distributor_code: '',
      lab_name: '',
      email: '',
      mobile: '',
      address: '',
      country: 'India',
      state: '',
      city: '',
      pin: ''
    });
    setEditingLab(null);
    setError('');
    setSuccess('');
  };

  // Filter for Main Table
  const filteredLabs = labs.filter(lab => {
    const term = listSearchTerm.toLowerCase();
    return (lab.lab_name?.toLowerCase().includes(term) || lab.distributor_code?.toLowerCase().includes(term));
  });

  const filteredDropdownLabs = labs.filter(lab => lab.lab_name.toLowerCase().includes(selectedLabSearch.toLowerCase()));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      
      {error && <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-red-500/20 border border-red-500 text-red-300 px-6 py-3 rounded-xl backdrop-blur-md">{error}</div>}
      {success && <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-emerald-500/20 border border-emerald-500 text-emerald-300 px-6 py-3 rounded-xl backdrop-blur-md">{success}</div>}

      <div className="max-w-7xl mx-auto">
        
        {/* HEADER */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-6">
          <button onClick={() => navigate('/server')} className="text-slate-300 hover:text-white bg-slate-800/50 px-6 py-3 rounded-2xl border border-slate-700">Back to Server</button>
          
          <div className="text-center lg:text-left">
            <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 mb-2">Lab Management</h1>
            <p className="text-slate-400">Pre-register labs & manage installations</p>
          </div>

          <div className="flex gap-3">
            <button onClick={() => { resetForms(); setShowEditSearchPopup(true); }} className="bg-gradient-to-r from-emerald-500 to-green-600 text-white px-6 py-3 rounded-2xl shadow-lg hover:scale-105 transition flex items-center">
                Edit Lab
            </button>
            <button onClick={() => { resetForms(); setShowAddForm(true); }} className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-3 rounded-2xl shadow-lg hover:scale-105 transition flex items-center">
                + Register Lab
            </button>
          </div>
        </div>

        {/* ✅ STATS CARDS (RESTORED) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
           <div className="bg-slate-800/50 rounded-3xl p-6 shadow-xl border border-slate-700">
              <div className="flex items-center">
                 <div className="bg-cyan-500/20 p-3 rounded-2xl border border-cyan-500/30">
                    <span className="text-2xl">🏥</span>
                 </div>
                 <div className="ml-4">
                    <p className="text-sm font-medium text-slate-400">Total Labs</p>
                    <p className="text-2xl font-bold text-white">{labs.length}</p>
                 </div>
              </div>
           </div>
           <div className="bg-slate-800/50 rounded-3xl p-6 shadow-xl border border-slate-700">
              <div className="flex items-center">
                 <div className="bg-emerald-500/20 p-3 rounded-2xl border border-emerald-500/30">
                    <span className="text-2xl">✅</span>
                 </div>
                 <div className="ml-4">
                    <p className="text-sm font-medium text-slate-400">Active Labs</p>
                    <p className="text-2xl font-bold text-white">{activeLabsCount}</p>
                 </div>
              </div>
           </div>
           <div className="bg-slate-800/50 rounded-3xl p-6 shadow-xl border border-slate-700">
              <div className="flex items-center">
                 <div className="bg-purple-500/20 p-3 rounded-2xl border border-purple-500/30">
                    <span className="text-2xl">📅</span>
                 </div>
                 <div className="ml-4">
                    <p className="text-sm font-medium text-slate-400">This Month</p>
                    <p className="text-2xl font-bold text-white">+{thisMonthCount}</p>
                 </div>
              </div>
           </div>
        </div>

        {/* ✅ EDIT SEARCH POPUP (RESTORED) */}
        {showEditSearchPopup && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-slate-800 rounded-3xl p-8 max-w-2xl w-full border border-slate-700 shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-4 text-center">Find Lab to Edit</h2>
              
              <div className="flex mb-6 bg-slate-700 rounded-xl p-1">
                <button onClick={() => handleSearchTypeChange('name')} className={`flex-1 py-3 px-4 rounded-lg font-medium transition ${searchType === 'name' ? 'bg-slate-600 text-emerald-400 shadow-sm' : 'text-slate-300'}`}>By Name</button>
                <button onClick={() => handleSearchTypeChange('dropdown')} className={`flex-1 py-3 px-4 rounded-lg font-medium transition ${searchType === 'dropdown' ? 'bg-slate-600 text-emerald-400 shadow-sm' : 'text-slate-300'}`}>Select List</button>
              </div>

              <form onSubmit={handleSearchSubmit}>
                <div className="mb-6">
                   {searchType === 'dropdown' ? (
                      <div className="relative">
                          <input type="text" value={selectedLabSearch} onChange={(e) => { setSelectedLabSearch(e.target.value); setShowDropdown(true); }} className="w-full px-4 py-4 bg-slate-700 border-2 border-slate-600 rounded-2xl text-white outline-none" placeholder="Type to search..." />
                          {showDropdown && filteredDropdownLabs.length > 0 && (
                             <div className="absolute z-10 w-full mt-1 bg-slate-700 border border-slate-600 rounded-2xl shadow-2xl max-h-60 overflow-y-auto">
                                {filteredDropdownLabs.map(l => (
                                   <div key={l.id} onClick={() => handleDropdownItemClick(l)} className="px-4 py-3 hover:bg-slate-600 cursor-pointer border-b border-slate-600">
                                      <span className="text-white font-medium">{l.lab_name}</span>
                                   </div>
                                ))}
                             </div>
                          )}
                      </div>
                   ) : (
                      <input type="text" value={searchValue} onChange={(e) => setSearchValue(e.target.value)} className="w-full px-4 py-4 bg-slate-700 border-2 border-slate-600 rounded-2xl text-white outline-none" placeholder="Enter Lab Name" />
                   )}
                </div>

                {/* Results List */}
                {showSearchResults && (
                   <div className="mb-6 max-h-60 overflow-y-auto space-y-3">
                      {searchResults.map(lab => (
                         <div key={lab.id} onClick={() => handleSelectLabForEdit(lab)} className="bg-slate-700/50 border border-emerald-500/30 p-4 rounded-2xl cursor-pointer hover:bg-emerald-900/20 flex justify-between items-center">
                            <div>
                               <div className="font-bold text-white">{lab.lab_name}</div>
                               <div className="text-sm text-slate-400">{lab.city}, {lab.state}</div>
                            </div>
                            <span className="text-emerald-400">Select →</span>
                         </div>
                      ))}
                   </div>
                )}

                <div className="flex gap-4">
                   <button type="button" onClick={resetForms} className="flex-1 bg-slate-600 text-white py-3 rounded-2xl hover:bg-slate-700">Cancel</button>
                   <button type="submit" className="flex-1 bg-emerald-600 text-white py-3 rounded-2xl hover:bg-emerald-700">Search</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ADD / EDIT LAB FORM */}
        {(showAddForm || showEditForm) && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-slate-800 rounded-3xl p-8 max-w-4xl w-full border border-slate-700 shadow-2xl">
              <div className="flex justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">{showAddForm ? 'New Lab Registration' : `Edit Lab: ${editingLab?.lab_name}`}</h2>
                <button onClick={resetForms} className="text-slate-400 hover:text-white">✕</button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-6">
                  {/* Distributor Selection - Disabled in Edit Mode */}
                  <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600">
                      <label className="text-indigo-300 block mb-2 font-semibold">Assign to Distributor *</label>
                      <select name="distributor_code" value={formData.distributor_code} onChange={handleInputChange} className="w-full bg-slate-700 border-2 border-slate-600 rounded-xl p-3 text-white focus:border-indigo-500 outline-none" required disabled={showEditForm}>
                          <option value="">-- Select Distributor --</option>
                          {distributors.map(d => <option key={d.code} value={d.code}>{d.name} ({d.code})</option>)}
                      </select>
                      {showAddForm && <p className="text-xs text-slate-400 mt-2">Machine ID will be auto-assigned upon installation.</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div><label className="text-slate-300 block mb-1">Lab Name *</label><input name="lab_name" value={formData.lab_name} onChange={handleInputChange} className="w-full bg-slate-700 border border-slate-600 rounded-xl p-3 text-white" required /></div>
                      <div><label className="text-slate-300 block mb-1">Email *</label><input name="email" type="email" value={formData.email} onChange={handleInputChange} className="w-full bg-slate-700 border border-slate-600 rounded-xl p-3 text-white" required /></div>
                      <div><label className="text-slate-300 block mb-1">Mobile *</label><input name="mobile" value={formData.mobile} onChange={handleInputChange} className="w-full bg-slate-700 border border-slate-600 rounded-xl p-3 text-white" required maxLength={10} /></div>
                      <div><label className="text-slate-300 block mb-1">Pincode *</label><input name="pin" value={formData.pin} onChange={handleInputChange} className="w-full bg-slate-700 border border-slate-600 rounded-xl p-3 text-white" required maxLength={6} /></div>
                  </div>

                  <div className="space-y-2">
                      <label className="text-slate-300 block mb-1">Location *</label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
                          <input value="India" readOnly className="w-full bg-slate-800 border-2 border-slate-600 p-3 text-slate-400 cursor-not-allowed" />
                          <select name="state" value={formData.state} onChange={handleStateChange} className="w-full bg-slate-700 border-2 border-slate-600 p-3 text-white" required>
                              <option value="">State</option>
                              {Object.keys(LOCATION_DATA).map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <select name="city" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} className="w-full bg-slate-700 border-2 border-slate-600 p-3 text-white" required disabled={!formData.state}>
                              <option value="">City</option>
                              {formData.state && LOCATION_DATA[formData.state]?.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                      </div>
                      <input name="address" value={formData.address} onChange={handleInputChange} placeholder="Street Address" className="w-full bg-slate-700 border-2 border-slate-600 rounded-b-xl p-3 text-white mt-[-2px]" required />
                  </div>

                  <div className="flex gap-4 pt-4">
                      <button type="button" onClick={resetForms} className="flex-1 bg-slate-600 text-white py-4 rounded-2xl hover:bg-slate-700">Cancel</button>
                      <button type="submit" disabled={isLoading} className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl hover:bg-emerald-700 font-bold">{isLoading ? 'Saving...' : (showEditForm ? 'Update Lab' : 'Register Lab')}</button>
                  </div>
              </form>
            </div>
          </div>
        )}

        {/* SEARCH BAR FOR TABLE */}
        <div className="mb-4">
            <input type="text" placeholder="Search by Lab Name, Distributor..." value={listSearchTerm} onChange={(e) => setListSearchTerm(e.target.value)} className="w-full max-w-md px-4 py-2 bg-slate-700 border-2 border-slate-600 rounded-2xl text-white outline-none focus:border-cyan-500" />
        </div>

        {/* ✅ TABLE: MACHINE CODE REMOVED */}
        <div className="bg-slate-800/50 rounded-3xl shadow-xl border border-slate-700 overflow-hidden">
  <table className="min-w-full divide-y divide-slate-700">
    <thead className="bg-slate-700">
      <tr>
        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase">Lab Name</th>
        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase">Distributor</th>
        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase">Location & Address</th>
        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase">Contact</th>
        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase">Status</th>
        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase">Action</th>
      </tr>
    </thead>
    <tbody className="divide-y divide-slate-700 bg-slate-800/30">
      {filteredLabs.length === 0 ? (
        <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">No labs found.</td></tr>
      ) : filteredLabs.map((lab) => (
        <tr key={lab.id} className="hover:bg-slate-700/50 transition">
          {/* 1. Lab Name */}
          <td className="px-6 py-4 text-white font-medium">{lab.lab_name}</td>
          
          {/* 2. Distributor */}
          <td className="px-6 py-4 text-cyan-400 font-mono">{lab.distributor_code}</td>
          
          {/* 3. Location */}
          <td className="px-6 py-4">
            <div className="text-white text-sm">{lab.address}</div>
            <div className="text-xs text-slate-400">{lab.city}, {lab.state} - {lab.pin}</div>
          </td>

          {/* 4. Contact */}
          <td className="px-6 py-4">
             <div className="text-white text-sm">{lab.mobile}</div>
             <div className="text-xs text-slate-500">{lab.email}</div>
          </td>

          {/* 5. Status */}
          <td className="px-6 py-4">
            <span className={`px-2 py-1 rounded-md text-xs font-bold ${lab.status === 'PENDING' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
              {lab.status === 'PENDING' ? 'Pending Install' : 'Active'}
            </span>
          </td>

          {/* 6. Action */}
          <td className="px-6 py-4 flex gap-3">
            <button onClick={() => handleSelectLabForEdit(lab)} className="text-blue-400 hover:text-blue-300 text-sm font-medium">Edit</button>
            <button onClick={() => handleDeleteLab(lab.id)} className="text-red-400 hover:text-red-300 text-sm font-medium">Delete</button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

      </div>
    </div>
  );
};

export default LabRegistration;