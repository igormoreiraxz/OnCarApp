
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, RideCategory, Location, Trip, SubScreenType, UserRole, PaymentMethod, Message, Driver } from './types';
import { RIDE_OPTIONS, INITIAL_LOCATION, MOCK_DRIVERS } from './constants';
import MapContainer from './components/MapContainer';
import BottomSheet from './components/BottomSheet';
import DriverBottomSheet from './components/DriverBottomSheet';
import SearchBar from './components/SearchBar';
import Sidebar from './components/Sidebar';
import SubScreenOverlay from './components/SubScreenOverlay';
import LoginScreen from './components/LoginScreen';
import SplashScreen from './components/SplashScreen';
import KYCScreen from './components/KYCScreen';
import ChatOverlay from './components/ChatOverlay';
import DriverRideRequest from './components/DriverRideRequest';
import DriverStatsBar from './components/DriverStatsBar';
import DriverFinishOverlay from './components/DriverFinishOverlay';
import PaymentOverlay from './components/PaymentOverlay';
import VoiceAssistant from './components/VoiceAssistant';
import AdminDashboard from './components/AdminDashboard';
import { getSmartRouteInsights, reverseGeocodeWithAI } from './geminiService';
import { supabase } from './supabaseClient';

const ADMIN_EMAIL = 'igormoreira1906@gmail.com';

const PAYMENT_METHODS: PaymentMethod[] = [
  { id: '1', label: 'OnWallet (R$ 124,50)', icon: 'fa-wallet', type: 'wallet' },
  { id: '4', label: 'PIX', icon: 'fa-qrcode', type: 'pix' },
  { id: '2', label: 'Mastercard •••• 4242', icon: 'fa-cc-mastercard', type: 'card' },
  { id: '3', label: 'Dinheiro', icon: 'fa-money-bill-wave', type: 'cash' },
];

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SPLASH);
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [isDriverOnline, setIsDriverOnline] = useState(false);
  const [activeSubScreen, setActiveSubScreen] = useState<SubScreenType>(null);
  const [origin, setOrigin] = useState<Location>(INITIAL_LOCATION);
  const [destination, setDestination] = useState<Location | null>(null);
  const [selectedRide, setSelectedRide] = useState<RideCategory>(RideCategory.CAR);
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>(PAYMENT_METHODS[0]);
  const [currentTrip, setCurrentTrip] = useState<Trip | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [routeInsights, setRouteInsights] = useState<{text: string, links: any[]}>({ text: '', links: [] });
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [gpsStatus, setGpsStatus] = useState<'tracking' | 'error' | 'denied' | 'timeout'>('tracking');
  const [userSession, setUserSession] = useState<any>(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showFinishSummary, setShowFinishSummary] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isUpdatingLocation, setIsUpdatingLocation] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<{code: string, discount: number} | null>(null);
  const [networkError, setNetworkError] = useState(false);
  
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('theme');
      return stored === 'dark' || stored === null;
    } catch { return true; }
  });
  
  const [driverStats, setDriverStats] = useState({ earnings: 0, count: 0 });

  const lastUpdateRef = useRef<{ lat: number; lng: number; time: number }>({ lat: 0, lng: 0, time: 0 });
  const watchIdRef = useRef<number | null>(null);
  const syncChannelRef = useRef<any>(null);
  const chatChannelRef = useRef<any>(null);

  const userName = userSession?.user?.user_metadata?.full_name || userSession?.user?.email?.split('@')[0] || 'Usuário';

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Inicialização de Auth com tratamento de erro robusto
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (!supabase.auth) throw new Error("Supabase client not initialized");
        
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;
        
        setUserSession(session);
        if (session) {
          const isMasterAdmin = session.user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
          const role = isMasterAdmin ? 'admin' : (session.user.user_metadata.role || 'passenger');
          setUserRole(role);
          
          const needsKYC = session.user.user_metadata.needs_kyc;
          
          if (role === 'driver' && needsKYC && !isMasterAdmin) {
            setAppState(AppState.KYC_VERIFICATION);
          } else {
            setAppState(AppState.IDLE);
          }
        } else {
          setAppState(prev => prev === AppState.SPLASH ? AppState.SPLASH : AppState.LOGIN);
        }
      } catch (err: any) {
        console.error("Erro na inicialização da sessão:", err);
        if (err.message === 'Failed to fetch') {
          setNetworkError(true);
        }
        setAppState(AppState.LOGIN);
      }
    };
    initAuth();

    if (supabase.auth) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setUserSession(session);
        if (session) {
          const isMasterAdmin = session.user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
          const role = isMasterAdmin ? 'admin' : (session.user.user_metadata.role || 'passenger');
          setUserRole(role);
          
          const needsKYC = session.user.user_metadata.needs_kyc;
          
          if (role === 'driver' && needsKYC && !isMasterAdmin) {
            setAppState(AppState.KYC_VERIFICATION);
          } else {
            setAppState(AppState.IDLE);
          }
        } else {
          setAppState(AppState.LOGIN);
        }
      });
      return () => subscription.unsubscribe();
    }
  }, []);

  // --- SINCRONIZAÇÃO EM TEMPO REAL (WEBSOCKETS) ---

  // Canal de Sincronização de Viagem e Localização
  useEffect(() => {
    if (!currentTrip?.id || userRole === 'admin' || !supabase.channel) return;

    try {
      const channelId = `trip-sync-${currentTrip.id}`;
      syncChannelRef.current = supabase.channel(channelId);

      syncChannelRef.current
        .on('broadcast', { event: 'location' }, (payload: any) => {
          if (userRole === 'passenger') {
            setCurrentTrip(prev => {
              if (!prev || !prev.driver) return prev;
              return {
                ...prev,
                driver: {
                  ...prev.driver,
                  location: payload.payload
                }
              };
            });
          }
        })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'trips', filter: `id=eq.${currentTrip.id}` }, (payload: any) => {
          const updated = payload.new;
          if (updated.status === 'accepted' && updated.driver_id && userRole === 'passenger') {
            const driver = MOCK_DRIVERS[0]; 
            setCurrentTrip(prev => prev ? { ...prev, id: updated.id, driver, status: 'accepted' } : null);
            setAppState(AppState.DRIVER_ASSIGNED);
          }
          if (updated.status === 'arrived') setAppState(AppState.DRIVER_WAITING);
          if (updated.status === 'ongoing') setAppState(AppState.ON_TRIP);
          if (updated.status === 'completed') setAppState(AppState.RATING);
        })
        .subscribe();

      chatChannelRef.current = supabase.channel(`chat-${currentTrip.id}`);
      chatChannelRef.current
        .on('broadcast', { event: 'message' }, (payload: any) => {
          const newMsg: Message = {
            id: Date.now().toString(),
            sender: payload.payload.sender,
            text: payload.payload.text,
            timestamp: new Date()
          };
          setChatMessages(prev => [...prev, newMsg]);
        })
        .subscribe();
    } catch (err) {
      console.warn("Realtime channels could not be established:", err);
    }

    return () => {
      if (syncChannelRef.current) supabase.removeChannel(syncChannelRef.current);
      if (chatChannelRef.current) supabase.removeChannel(chatChannelRef.current);
    };
  }, [currentTrip?.id, userRole]);

  // Broadcast de Localização (Se for motorista em viagem)
  useEffect(() => {
    if (userRole === 'driver' && isDriverOnline && appState !== AppState.IDLE && syncChannelRef.current) {
      const interval = setInterval(() => {
        try {
          syncChannelRef.current.send({
            type: 'broadcast',
            event: 'location',
            payload: { lat: origin.lat, lng: origin.lng }
          });
        } catch (e) {}
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [userRole, isDriverOnline, appState, origin]);

  // Escutar por novas corridas (Se for motorista online)
  useEffect(() => {
    if (userRole === 'driver' && isDriverOnline && appState === AppState.IDLE && supabase.channel) {
      try {
        const channel = supabase
          .channel('new-rides')
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'trips', filter: `status=eq.pending` }, (payload) => {
            const newTripData = payload.new;
            const incomingTrip: Trip = {
              id: newTripData.id,
              origin: { address: newTripData.origin_address, lat: newTripData.origin_lat, lng: newTripData.origin_lng },
              destination: { address: newTripData.dest_address, lat: newTripData.dest_lat, lng: newTripData.dest_lng },
              rideType: newTripData.ride_type as RideCategory,
              price: newTripData.price,
              passengerName: newTripData.passenger_name || 'Passageiro'
            };
            setCurrentTrip(incomingTrip);
            setAppState(AppState.DRIVER_RIDE_REQUEST);
          })
          .subscribe();
        return () => { supabase.removeChannel(channel); };
      } catch (e) {}
    }
  }, [userRole, isDriverOnline, appState]);

  // --- HANDLERS ---

  const handleSendMessage = (text: string) => {
    if (!chatChannelRef.current || !currentTrip) return;
    
    try {
      const msgData = { sender: userRole, text };
      chatChannelRef.current.send({
        type: 'broadcast',
        event: 'message',
        payload: msgData
      });
    } catch (e) {}

    const newMsg: Message = {
      id: Date.now().toString(),
      sender: userRole as any,
      text,
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, newMsg]);
  };

  const handleVoiceAction = (action: string, args?: any) => {
    if (action === 'solicitar_corrida' && args?.destino) {
      handleSearch(args.destino);
    } else if (action === 'cancelar_corrida') {
      setShowCancelConfirm(true);
    } else if (action === 'enviar_mensagem_motorista' && args?.mensagem) {
      handleSendMessage(args.mensagem);
    }
  };

  const updateAddress = useCallback(async (lat: number, lng: number, force = false) => {
    if (isUpdatingLocation && !force) return;
    const now = Date.now();
    if (!force && now - lastUpdateRef.current.time < 60000) return;
    setIsUpdatingLocation(true);
    try {
      lastUpdateRef.current = { lat, lng, time: now };
      const address = await reverseGeocodeWithAI(lat, lng);
      setOrigin(prev => ({ ...prev, address: address || prev.address, lat, lng }));
    } catch (error) {} finally {
      setIsUpdatingLocation(false);
    }
  }, [isUpdatingLocation]);

  const startGpsTracking = useCallback(() => {
    if (userRole === 'admin') return; 
    if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
    if ("geolocation" in navigator) {
      const geoOptions = { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 };
      navigator.geolocation.getCurrentPosition((pos) => {
        setGpsStatus('tracking');
        updateAddress(pos.coords.latitude, pos.coords.longitude, true);
      }, () => setGpsStatus('error'), geoOptions);
      watchIdRef.current = navigator.geolocation.watchPosition((position) => {
        setGpsStatus('tracking');
        updateAddress(position.coords.latitude, position.coords.longitude);
      }, () => setGpsStatus('error'), geoOptions);
    }
  }, [updateAddress, userRole]);

  useEffect(() => {
    if (appState !== AppState.SPLASH && appState !== AppState.LOGIN && appState !== AppState.KYC_VERIFICATION && userRole !== 'admin') startGpsTracking();
    return () => { if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current); };
  }, [appState, startGpsTracking, userRole]);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  const handleSearch = async (dest: string) => {
    setAppState(AppState.SELECTING_RIDE);
    setDestination({ address: dest, lat: origin.lat + 0.01, lng: origin.lng + 0.01 });
    try {
      const insights = await getSmartRouteInsights(origin.address, dest);
      setRouteInsights(insights);
    } catch (e) {
      console.error("Search insights error:", e);
    }
  };

  const handlePaymentComplete = async () => {
    if (!destination) return;
    setAppState(AppState.FINDING_DRIVER);
    
    const finalPrice = appliedCoupon 
      ? (RIDE_OPTIONS.find(r => r.type === selectedRide)?.price || 0) * (1 - appliedCoupon.discount / 100)
      : (RIDE_OPTIONS.find(r => r.type === selectedRide)?.price || 0);

    try {
      if (!userSession || !supabase.from) throw new Error("Offline mode");

      const { data, error } = await supabase.from('trips').insert({
        passenger_id: userSession.user.id,
        passenger_name: userName,
        origin_address: origin.address,
        origin_lat: origin.lat, origin_lng: origin.lng,
        dest_address: destination.address,
        dest_lat: destination.lat, dest_lng: destination.lng,
        ride_type: selectedRide,
        price: finalPrice,
        status: 'pending'
      }).select().single();

      if (error) throw error;
      if (data) setCurrentTrip({ id: data.id, origin, destination, rideType: selectedRide, price: data.price, status: 'pending' });
    } catch (err) {
      // Fallback para modo demo/offline se o servidor falhar
      console.warn("Proceeding in Demo Mode (Mock Trip)");
      setTimeout(() => {
        const mockTrip: Trip = { 
          id: 'demo-' + Date.now(), 
          origin, 
          destination, 
          rideType: selectedRide, 
          price: finalPrice, 
          status: 'accepted',
          driver: MOCK_DRIVERS[0] 
        };
        setCurrentTrip(mockTrip);
        setAppState(AppState.DRIVER_ASSIGNED);
      }, 3000);
    }
  };

  const handleConfirmRide = async () => {
    if (!destination) return;
    setAppState(AppState.PAYMENT_PROCESS);
  };

  const handleKYCComplete = async (data: { name: string }) => {
    try {
      if (supabase.auth) await supabase.auth.updateUser({ data: { full_name: data.name, is_verified: true, needs_kyc: false } });
      setAppState(AppState.IDLE);
    } catch (e) { setAppState(AppState.IDLE); }
  };

  const handleLogout = async () => {
    try { if (supabase.auth) await supabase.auth.signOut(); } catch (e) {}
    setAppState(AppState.LOGIN);
    setUserRole(null);
    setUserSession(null);
    setIsDriverOnline(false);
    setCurrentTrip(null);
  };

  const handleDemoLogin = (role: UserRole) => {
    setUserRole(role);
    setUserSession({ user: { user_metadata: { full_name: 'Demo User', role: role }, email: 'demo@oncar.app' } });
    setAppState(AppState.IDLE);
  };

  return (
    <div className={`relative h-screen w-full bg-slate-100 dark:bg-slate-950 overflow-hidden text-slate-900 dark:text-slate-100 transition-colors duration-500`}>
      {/* Alerta de Erro de Rede */}
      {networkError && (
        <div className="fixed top-0 left-0 right-0 z-[1100] bg-orange-500 text-white p-2 text-center text-[10px] font-black uppercase tracking-widest animate-in slide-in-from-top">
          Servidor Indisponível - Operando em Modo Demonstração
        </div>
      )}

      {appState === AppState.SPLASH && (
        <SplashScreen onFinish={() => {
          if (userSession) {
            const isMasterAdmin = userSession.user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
            const role = isMasterAdmin ? 'admin' : (userSession.user.user_metadata.role || 'passenger');
            const needsKYC = userSession.user.user_metadata.needs_kyc;
            
            if (role === 'driver' && needsKYC && !isMasterAdmin) setAppState(AppState.KYC_VERIFICATION);
            else setAppState(AppState.IDLE);
          } else {
            setAppState(AppState.LOGIN);
          }
        }} />
      )}
      {appState === AppState.LOGIN && (
        <LoginScreen 
          onLogin={(role) => { setUserRole(role); }} 
          onDemoLogin={handleDemoLogin}
          isOffline={networkError} 
        />
      )}
      {appState === AppState.KYC_VERIFICATION && (
        <KYCScreen userRole={userRole} onComplete={handleKYCComplete} />
      )}

      {appState !== AppState.SPLASH && appState !== AppState.LOGIN && appState !== AppState.KYC_VERIFICATION && (
        <>
          <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} onNavigate={(type) => {
            if (type === null) handleLogout();
            else setActiveSubScreen(type);
            setIsSidebarOpen(false);
          }} userName={userName} userRole={userRole} />
          <SubScreenOverlay type={activeSubScreen} onClose={() => setActiveSubScreen(null)} isDarkMode={isDarkMode} onToggleDarkMode={() => setIsDarkMode(!isDarkMode)} userRole={userRole} />
          
          {userRole !== 'admin' ? (
            <div className={`absolute inset-0 z-[5] transition-all duration-700`}>
              <MapContainer 
                appState={appState} userRole={userRole} isDriverOnline={isDriverOnline}
                driver={userRole === 'driver' ? undefined : currentTrip?.driver} 
                destination={destination || currentTrip?.destination || null} 
                origin={userRole === 'driver' && currentTrip && appState !== AppState.ON_TRIP ? currentTrip.origin : origin} 
                isDarkMode={isDarkMode} onRecenter={() => updateAddress(origin.lat, origin.lng, true)} 
              />
            </div>
          ) : (
            <div className="absolute inset-0 z-[5] bg-slate-100 dark:bg-slate-950 overflow-y-auto p-6 pt-20">
               <AdminDashboard onBack={() => {}} isMainView={true} />
            </div>
          )}

          <div className="absolute top-0 left-0 right-0 p-4 z-[10] flex flex-col items-center gap-3 pointer-events-none">
            <div className="w-full flex justify-between items-center pointer-events-auto">
              <button onClick={() => setIsSidebarOpen(true)} className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl shadow-sm flex items-center justify-center border border-slate-100 dark:border-slate-700 active:scale-90">
                <i className="fas fa-bars text-xl"></i>
              </button>
            </div>
            {appState === AppState.IDLE && userRole === 'passenger' && (
              <div className="pointer-events-auto mt-2 w-full max-w-md animate-in fade-in slide-in-from-top-4 duration-700">
                <SearchBar onSearch={handleSearch} currentAddress={origin.address} lat={origin.lat} lng={origin.lng} />
              </div>
            )}
          </div>

          <div className="absolute bottom-0 left-0 right-0 z-[20]">
            {userRole === 'passenger' && (
              <BottomSheet 
                appState={appState} selectedRide={selectedRide} onRideSelect={setSelectedRide}
                paymentMethods={PAYMENT_METHODS} selectedPayment={selectedPayment} onPaymentSelect={setSelectedPayment}
                onConfirm={handleConfirmRide} onCancel={() => setAppState(AppState.IDLE)}
                onFinishTrip={() => setAppState(AppState.RATING)}
                onRatingSubmit={() => { setAppState(AppState.IDLE); setDestination(null); setCurrentTrip(null); setAppliedCoupon(null); }}
                appliedCoupon={appliedCoupon} insights={routeInsights.text} currentTrip={currentTrip} 
                onOpenChat={() => setIsChatOpen(true)}
              />
            )}
            
            {userRole === 'driver' && (
              <div className="space-y-4">
                {currentTrip && appState !== AppState.IDLE && (
                  <DriverBottomSheet 
                    appState={appState} trip={currentTrip} 
                    onArrived={() => setAppState(AppState.DRIVER_WAITING)}
                    onStartTrip={() => setAppState(AppState.ON_TRIP)}
                    onFinish={() => setShowFinishSummary(true)}
                    onOpenChat={() => setIsChatOpen(true)}
                  />
                )}
                {appState === AppState.IDLE && (
                  <div className="px-6 pb-6 pointer-events-auto">
                    <button 
                      onClick={() => setIsDriverOnline(!isDriverOnline)}
                      className={`w-full h-16 rounded-2xl font-black text-lg shadow-xl transition-all ${isDriverOnline ? 'bg-red-500 text-white' : 'bg-emerald-600 text-white'}`}
                    >
                      {isDriverOnline ? 'FICAR OFFLINE' : 'FICAR ONLINE'}
                    </button>
                  </div>
                )}
                {appState === AppState.IDLE && isDriverOnline && <DriverStatsBar earnings={driverStats.earnings} tripCount={driverStats.count} />}
              </div>
            )}
          </div>
          {userRole !== 'admin' && (appState === AppState.IDLE || appState === AppState.ON_TRIP || appState === AppState.DRIVER_ASSIGNED) && (
            <VoiceAssistant onAction={handleVoiceAction} userRole={userRole} />
          )}
          {appState === AppState.PAYMENT_PROCESS && (
            <PaymentOverlay method={selectedPayment} price={18.5} onSuccess={handlePaymentComplete} onCancel={() => setAppState(AppState.SELECTING_RIDE)} />
          )}
        </>
      )}
    </div>
  );
};

export default App;
