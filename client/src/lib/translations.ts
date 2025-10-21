export const translations = {
  es: {
    // Header
    appName: "iWeather",
    login: "Login",
    logout: "Cerrar Sesión",
    searchCity: "Buscar ciudad...",
    myLocation: "Usar mi ubicación",
    favorites: "Ciudades Favoritas",
    noFavorites: "No hay ciudades favoritas",
    settings: "Configuración",
    
    // Weather Hero
    feelsLike: "Sensación",
    high: "Máx",
    low: "Mín",
    
    // Hourly Forecast
    hourlyForecast: "Pronóstico de 24 horas",
    scrollHint: "← Desliza para ver todas las horas →",
    precipitation: "Lluvia",
    wind: "Viento",
    humidity: "Humedad",
    
    // Daily Forecast
    dailyForecast: "Pronóstico de 7 días",
    
    // Weather Info
    uvIndex: "Índice UV",
    visibility: "Visibilidad",
    pressure: "Presión",
    
    // Days of week
    monday: "Lun",
    tuesday: "Mar",
    wednesday: "Mié",
    thursday: "Jue",
    friday: "Vie",
    saturday: "Sáb",
    sunday: "Dom",
    
    // Login Modal
    welcomeToIWeather: "Bienvenido a iWeather",
    loginTab: "Iniciar Sesión",
    registerTab: "Registrarse",
    email: "Correo electrónico",
    password: "Contraseña",
    confirmPassword: "Confirmar contraseña",
    name: "Nombre",
    forgotPassword: "¿Olvidaste tu contraseña?",
    loginButton: "Iniciar Sesión",
    registerButton: "Registrarse",
    cancel: "Cancelar",
    loginSuccess: "¡Bienvenido!",
    loginSuccessDesc: "Sesión iniciada como",
    registerSuccess: "¡Cuenta creada!",
    registerSuccessDesc: "Ahora puedes iniciar sesión con tus credenciales",
    passwordMismatch: "Las contraseñas no coinciden",
    
    // Settings Sheet
    settingsTitle: "Configuración",
    unitsSection: "Sistema de Unidades",
    metric: "Métrico (°C, km/h)",
    imperial: "Imperial (°F, mph)",
    languageSection: "Idioma",
    spanish: "Español",
    english: "English",
    favoritesSection: "Ubicaciones Favoritas",
    historicalSection: "Datos Históricos",
    viewHistorical: "Ver pronósticos anteriores",
    selectDate: "Seleccionar fecha",
    close: "Cerrar",
    addToFavorites: "Agregar a favoritos",
    removeFromFavorites: "Quitar de favoritos",
  },
  en: {
    // Header
    appName: "iWeather",
    login: "Login",
    logout: "Logout",
    searchCity: "Search city...",
    myLocation: "Use my location",
    favorites: "Favorite Cities",
    noFavorites: "No favorite cities",
    settings: "Settings",
    
    // Weather Hero
    feelsLike: "Feels like",
    high: "High",
    low: "Low",
    
    // Hourly Forecast
    hourlyForecast: "24-Hour Forecast",
    scrollHint: "← Scroll to see all hours →",
    precipitation: "Rain",
    wind: "Wind",
    humidity: "Humidity",
    
    // Daily Forecast
    dailyForecast: "7-Day Forecast",
    
    // Weather Info
    uvIndex: "UV Index",
    visibility: "Visibility",
    pressure: "Pressure",
    
    // Days of week
    monday: "Mon",
    tuesday: "Tue",
    wednesday: "Wed",
    thursday: "Thu",
    friday: "Fri",
    saturday: "Sat",
    sunday: "Sun",
    
    // Login Modal
    welcomeToIWeather: "Welcome to iWeather",
    loginTab: "Login",
    registerTab: "Register",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm password",
    name: "Name",
    forgotPassword: "Forgot your password?",
    loginButton: "Login",
    registerButton: "Register",
    cancel: "Cancel",
    loginSuccess: "Welcome!",
    loginSuccessDesc: "Logged in as",
    registerSuccess: "Account created!",
    registerSuccessDesc: "You can now login with your credentials",
    passwordMismatch: "Passwords do not match",
    
    // Settings Sheet
    settingsTitle: "Settings",
    unitsSection: "Unit System",
    metric: "Metric (°C, km/h)",
    imperial: "Imperial (°F, mph)",
    languageSection: "Language",
    spanish: "Español",
    english: "English",
    favoritesSection: "Favorite Locations",
    historicalSection: "Historical Data",
    viewHistorical: "View past forecasts",
    selectDate: "Select date",
    close: "Close",
    addToFavorites: "Add to favorites",
    removeFromFavorites: "Remove from favorites",
  },
};

export type TranslationKey = keyof typeof translations.es;
