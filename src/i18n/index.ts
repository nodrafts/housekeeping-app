import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

export type AppLanguage = 'en' | 'es';

const LANGUAGE_STORAGE_KEY = 'nodrafts.housekeeping.language';

const en = {
  common: {
    cancel: 'Cancel', continue: 'Continue', retry: 'Retry', save: 'Save', saving: 'Saving...',
    logout: 'Logout', signOut: 'Sign out', yes: 'Yes', no: 'No', unknown: 'Unknown',
  },
  navigation: {
    housekeeping: 'Rooms', schedule: 'Schedule', chat: 'Chat', settings: 'Settings', profile: 'Me',
    roomDetails: 'Room details', reportIssue: 'Report an issue',
  },
  auth: {
    welcome: 'Welcome back', subtitle: 'Sign in to continue to housekeeping', email: 'Email',
    password: 'Password', signIn: 'Sign in', signingIn: 'Signing in...', invalid: 'Invalid email or password',
    brandTagline: 'YOUR HOTEL. YOUR TEAM.', startShift: 'Log in to start your shift.', workEmail: 'Work email',
    emailPlaceholder: 'you@hotel.com', passwordPlaceholder: 'Enter your password', loginPasswordPlaceholder: 'Your password', show: 'Show', hide: 'Hide',
    needHelp: 'Need help logging in?', helpMessage: 'Please contact your hotel manager to reset your access.', login: 'Log in', loginFooter: 'Your tools and rooms appear after login.',
    forgotPassword: 'Forgot password?', resetPassword: 'Reset your password', resetInstructions: 'Enter the temporary password provided by your manager.',
    temporaryPassword: 'Temporary password', temporaryPasswordPlaceholder: 'Enter temporary password', verifyTemporaryPassword: 'Submit', verifyingTemporaryPassword: 'Checking...',
    createNewPassword: 'Create new password', newPassword: 'New password', newPasswordPlaceholder: 'At least 8 characters', confirmPassword: 'Confirm new password', confirmPasswordPlaceholder: 'Enter new password again',
    saveNewPassword: 'Save new password', savingNewPassword: 'Saving...', passwordRule: 'Use at least 8 characters.', passwordMismatch: 'Passwords do not match.',
    requiredResetFields: 'Enter your email and temporary password.', invalidTemporaryCredentials: 'Email or temporary password is incorrect.', temporaryPasswordNotRequired: 'This account does not have a temporary password. You can log in normally.',
    passwordChangeFailed: 'Could not change the password. Ask your manager for a new temporary password.', passwordChanged: 'Password changed. Log in with your new password.', backToLogin: 'Back to login',
    selectHotel: 'Select a property', selectHotelSubtitle: 'Choose where you are working today',
    loadHotelsFailed: 'Could not load properties.', noHotels: 'No properties are available.', tapRetry: 'Tap to retry',
    selectOrganization: 'Select an organization', selectOrganizationSubtitle: 'Choose the organization you want to manage.',
    selectingOrganization: 'Opening organization...', loadOrganizationsFailed: 'Could not load organizations.',
    noOrganizations: 'No organizations are available.', selectOrganizationFailed: 'Could not open this organization. Please try again.',
    terms: 'By signing in, you agree to the applicable terms and privacy practices.', demo: 'Demo: maria@hotel.com / clean123',
  },
  rooms: {
    title: 'Housekeeping', today: 'Today {{date}}', room: 'Room {{number}}', floor: 'Floor {{floor}}',
    floorMissing: 'Floor not set', noRooms: 'No rooms due', noRoomsDescription: 'Today has no housekeeping tasks assigned for {{hotelCode}}.',
    completePercent: '{{percent}}% complete', issues_one: '{{count}} issue', issues_other: '{{count}} issues',
    starting: 'Starting...', cleaningStarted: 'Cleaning started', elapsed: 'Cleaning for {{time}}',
    couldNotStart: 'Could not start cleaning',
    greeting: 'Good morning, {{name}}', toDoCount: '{{count}} to do', readyCount: '{{count}} ready', allCount: 'All {{count}}',
  },
  chat: {
    title: 'Chat', all: 'All', unread: 'Unread', groups: 'Groups', channels: 'Channels', directMessages: 'People', noUnread: 'No unread conversations', search: 'Search channels or people...',
    loading: 'Loading conversations...', noChannels: 'No channels found', noPeople: 'No coworkers found',
    channelsLoadFailed: 'Could not load channels.', peopleLoadFailed: 'Could not load coworkers.',
    loadingMessages: 'Loading messages...', noMessages: 'No messages yet.', loadFailed: 'Could not load messages.',
    typeMessage: 'Type your message...', send: 'Send', unknown: 'Unknown', back: 'Back', connected: 'Connected', reconnecting: 'Reconnecting',
    incident: 'Incident {{id}}', room: 'Room', item: 'Item', issue: 'Issue', category: 'Category', severity: 'Severity',
    incidentHelp: 'This information is parsed from the incident notification message.', close: 'Close', channelDescription: 'Team conversation',
  },
  status: { ready: 'Ready', cleaning: 'Cleaning', stayOver: 'Stay over', checkout: 'Checkout' },
  checklist: {
    title: 'Checklist', completed: 'Completed', skipped: 'Skipped', markCompleted: 'Mark as completed',
    tapToSkip: 'Tap if not completed', roomReady: 'Room is Ready', markReady: 'Mark as Ready',
  },
  checklistItems: {
    bedsheets: 'Replace bedsheets and pillow covers', bathroom: 'Clean bathroom and replace towels',
    amenities: 'Restock soaps and amenities', trash: 'Empty trash bins', floor: 'Vacuum and mop the floor',
  },
  activity: { today: "Today's activity" },
  settings: {
    title: 'Settings', account: 'Account', name: 'Name', email: 'Email', role: 'Role', hotel: 'Hotel',
    admin: 'Admin', staff: 'Staff', language: 'Language', languageDescription: 'Choose the language used in the app.',
    english: 'English', spanish: 'Español', logoutTitle: 'Logout', logoutConfirm: 'Are you sure?',
  },
  profile: {
    title: 'Me', employee: 'Employee', assignedHotel: 'Assigned hotel', language: 'LANGUAGE', hotel: 'MY HOTEL', changeHotel: 'Change hotel',
    unlockNone: 'Phone unlock is not set up on this phone', unlockNoneDescription: 'Fingerprint or face unlock is unavailable.',
    support: 'Support', supportDescription: 'Get help with NoDrafts Housekeeping', privacy: 'Privacy Policy',
    privacyDescription: 'Learn how we handle your information', terms: 'Terms of Service',
    termsDescription: 'Read the terms for using this app', openLinkFailed: 'Could not open this page.',
  },
  issue: {
    report: 'Report an Issue', missingInfo: 'Missing info', fillAll: 'Please fill in all fields.',
    reported: 'Issue reported', couldNotSend: 'Could not send incident', itemType: 'Item type', item: 'Item',
    issue: 'Issue', category: 'Category', severity: 'Severity', movable: 'Movable', fixed: 'Fixed',
    noIssues: 'No issues found for this item.', safetyMedical: 'Safety / Medical', security: 'Security',
    facilities: 'Facilities', lostFound: 'Lost & Found', complianceRisk: 'Compliance / Risk', other: 'Other',
    low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical', detailsOptional: 'Details, optional',
    actionOptional: 'Action taken, optional', addPhoto: 'Add photo', choosePhoto: 'Choose how to attach the incident photo.',
    camera: 'Take photo', library: 'Choose from library', permissionNeeded: 'Permission needed',
    photoPermission: 'Allow photo access to attach incident images.', cameraPermission: 'Allow camera access to take incident photos.',
    photoLimit: 'Photo limit reached', photoLimitMessage: 'You can add up to {{count}} photos.',
    couldNotAddPhoto: 'Could not add photo', couldNotReport: 'Could not report issue', submit: 'Submit issue',
    whatHappened: 'What happened?', photos: 'Photos', uploading: 'Uploading photos...', sending: 'Sending...',
    sendReport: 'Send report', issueReported: 'Issue reported', cameraChoice: 'Camera', libraryChoice: 'Photo Library',
    brokenItem: 'Broken item', missingItem: 'Missing item', needsRepair: 'Needs repair', safetyConcern: 'Safety concern',
    instructions: 'Choose the item type, item, and issue for this room.', selectItemType: 'Select item type',
    selectItem: 'Select item', selectItemFirst: 'Select item first', selectItemTypeFirst: 'Select item type first',
    selectIssue: 'Select issue', selectCategory: 'Select category', selectSeverity: 'Select severity',
  },
  schedule: {
    title: 'My schedule', thisWeek: 'This week', today: 'Today', tomorrow: 'Tomorrow', off: 'Day off', viewAll: 'View all {{n}}', hours: '{{h}} hours',
    loading: 'Loading shifts...', loadFailed: 'Unable to load shifts', noShift: 'No shift',
    swap: 'Swap', swapShift: 'Swap shift', yourShift: 'Your shift', targetDate: 'Target date', swapWith: 'Swap with',
    noStaff: 'No available staff found', availableStaff: 'Available staff for this shift time', submitSwap: 'Request swap',
    submitting: 'Submitting...', day: 'Day', week: 'Week', month: 'Month', chooseDate: 'Choose date',
  },
};

const es: typeof en = {
  common: {
    cancel: 'Cancelar', continue: 'Continuar', retry: 'Reintentar', save: 'Guardar', saving: 'Guardando...',
    logout: 'Cerrar sesión', signOut: 'Cerrar sesión', yes: 'Sí', no: 'No', unknown: 'Desconocido',
  },
  navigation: {
    housekeeping: 'Mis habitaciones', schedule: 'Horario', chat: 'Chat', settings: 'Configuración', profile: 'Perfil',
    roomDetails: 'Detalles de la habitación', reportIssue: 'Reportar un problema',
  },
  auth: {
    welcome: 'Bienvenido de nuevo', subtitle: 'Inicia sesión para continuar con la limpieza', email: 'Correo electrónico',
    password: 'Contraseña', signIn: 'Iniciar sesión', signingIn: 'Iniciando sesión...', invalid: 'Correo o contraseña incorrectos',
    brandTagline: 'TU HOTEL. TU EQUIPO.', startShift: 'Inicia sesión para comenzar tu turno.', workEmail: 'Correo de trabajo',
    emailPlaceholder: 'tu@hotel.com', passwordPlaceholder: 'Ingresa tu contraseña', loginPasswordPlaceholder: 'Tu contraseña', show: 'Mostrar', hide: 'Ocultar',
    needHelp: '¿Necesitas ayuda para iniciar sesión?', helpMessage: 'Comunícate con el gerente de tu hotel para restablecer tu acceso.', login: 'Iniciar sesión', loginFooter: 'Tus herramientas y habitaciones aparecen después de iniciar sesión.',
    forgotPassword: '¿Olvidaste tu contraseña?', resetPassword: 'Restablece tu contraseña', resetInstructions: 'Ingresa la contraseña temporal proporcionada por tu gerente.',
    temporaryPassword: 'Contraseña temporal', temporaryPasswordPlaceholder: 'Ingresa la contraseña temporal', verifyTemporaryPassword: 'Enviar', verifyingTemporaryPassword: 'Verificando...',
    createNewPassword: 'Crea una nueva contraseña', newPassword: 'Nueva contraseña', newPasswordPlaceholder: 'Al menos 8 caracteres', confirmPassword: 'Confirma la nueva contraseña', confirmPasswordPlaceholder: 'Ingresa la nueva contraseña otra vez',
    saveNewPassword: 'Guardar nueva contraseña', savingNewPassword: 'Guardando...', passwordRule: 'Usa al menos 8 caracteres.', passwordMismatch: 'Las contraseñas no coinciden.',
    requiredResetFields: 'Ingresa tu correo y contraseña temporal.', invalidTemporaryCredentials: 'El correo o la contraseña temporal son incorrectos.', temporaryPasswordNotRequired: 'Esta cuenta no tiene una contraseña temporal. Puedes iniciar sesión normalmente.',
    passwordChangeFailed: 'No se pudo cambiar la contraseña. Solicita una nueva contraseña temporal a tu gerente.', passwordChanged: 'Contraseña cambiada. Inicia sesión con tu nueva contraseña.', backToLogin: 'Volver al inicio de sesión',
    selectHotel: 'Seleccionar una propiedad', selectHotelSubtitle: 'Elige dónde trabajarás hoy',
    loadHotelsFailed: 'No se pudieron cargar las propiedades.', noHotels: 'No hay propiedades disponibles.', tapRetry: 'Toca para reintentar',
    selectOrganization: 'Seleccionar una organización', selectOrganizationSubtitle: 'Elige la organización que deseas administrar.',
    selectingOrganization: 'Abriendo organización...', loadOrganizationsFailed: 'No se pudieron cargar las organizaciones.',
    noOrganizations: 'No hay organizaciones disponibles.', selectOrganizationFailed: 'No se pudo abrir esta organización. Inténtalo de nuevo.',
    terms: 'Al iniciar sesión, aceptas los términos y las prácticas de privacidad aplicables.', demo: 'Demo: maria@hotel.com / clean123',
  },
  rooms: {
    title: 'Limpieza', today: 'Hoy {{date}}', room: 'Habitación {{number}}', floor: 'Piso {{floor}}',
    floorMissing: 'Piso no asignado', noRooms: 'No hay habitaciones pendientes', noRoomsDescription: 'Hoy no tienes tareas de limpieza asignadas en {{hotelCode}}.',
    completePercent: '{{percent}}% completado', issues_one: '{{count}} problema', issues_other: '{{count}} problemas',
    starting: 'Iniciando...', cleaningStarted: 'Limpieza iniciada', elapsed: 'Limpiando durante {{time}}',
    couldNotStart: 'No se pudo iniciar la limpieza',
    greeting: 'Buenos días, {{name}}', toDoCount: '{{count}} pendientes', readyCount: '{{count}} listas', allCount: 'Todas {{count}}',
  },
  chat: {
    title: 'Chat', all: 'Todo', unread: 'No leídos', groups: 'Grupos', channels: 'Canales', directMessages: 'Personas', noUnread: 'No hay conversaciones sin leer', search: 'Buscar canales o personas...',
    loading: 'Cargando conversaciones...', noChannels: 'No se encontraron canales', noPeople: 'No se encontraron compañeros',
    channelsLoadFailed: 'No se pudieron cargar los canales.', peopleLoadFailed: 'No se pudieron cargar los compañeros.',
    loadingMessages: 'Cargando mensajes...', noMessages: 'Todavía no hay mensajes.', loadFailed: 'No se pudieron cargar los mensajes.',
    typeMessage: 'Escribe tu mensaje...', send: 'Enviar', unknown: 'Desconocido', back: 'Atrás', connected: 'Conectado', reconnecting: 'Reconectando',
    incident: 'Incidente {{id}}', room: 'Habitación', item: 'Artículo', issue: 'Problema', category: 'Categoría', severity: 'Gravedad',
    incidentHelp: 'Esta información se obtiene del mensaje de notificación del incidente.', close: 'Cerrar', channelDescription: 'Conversación del equipo',
  },
  status: { ready: 'Lista', cleaning: 'Limpiando', stayOver: 'Huésped permanece', checkout: 'Salida' },
  checklist: {
    title: 'Lista de tareas', completed: 'Completado', skipped: 'Omitido', markCompleted: 'Marcar como completado',
    tapToSkip: 'Toca si no se completó', roomReady: 'La habitación está lista', markReady: 'Marcar como lista',
  },
  checklistItems: {
    bedsheets: 'Cambiar las sábanas y fundas de almohada', bathroom: 'Limpiar el baño y cambiar las toallas',
    amenities: 'Reponer jabones y artículos de cortesía', trash: 'Vaciar los botes de basura', floor: 'Aspirar y trapear el piso',
  },
  activity: { today: 'Actividad de hoy' },
  settings: {
    title: 'Configuración', account: 'Cuenta', name: 'Nombre', email: 'Correo electrónico', role: 'Rol', hotel: 'Hotel',
    admin: 'Administrador', staff: 'Personal', language: 'Idioma', languageDescription: 'Elige el idioma de la aplicación.',
    english: 'English', spanish: 'Español', logoutTitle: 'Cerrar sesión', logoutConfirm: '¿Estás seguro?',
  },
  profile: {
    title: 'Yo', employee: 'Empleado', assignedHotel: 'Hotel asignado', language: 'IDIOMA', hotel: 'MI HOTEL', changeHotel: 'Cambiar hotel',
    unlockNone: 'El desbloqueo del teléfono no está configurado', unlockNoneDescription: 'El desbloqueo por huella o rostro no está disponible.',
    support: 'Soporte', supportDescription: 'Obtén ayuda con NoDrafts Housekeeping', privacy: 'Política de privacidad',
    privacyDescription: 'Conoce cómo manejamos tu información', terms: 'Términos de servicio',
    termsDescription: 'Lee los términos para usar esta aplicación', openLinkFailed: 'No se pudo abrir esta página.',
  },
  issue: {
    report: 'Reportar un problema', missingInfo: 'Falta información', fillAll: 'Completa todos los campos.',
    reported: 'Problema reportado', couldNotSend: 'No se pudo enviar el incidente', itemType: 'Tipo de artículo', item: 'Artículo',
    issue: 'Problema', category: 'Categoría', severity: 'Gravedad', movable: 'Movible', fixed: 'Fijo',
    noIssues: 'No se encontraron problemas para este artículo.', safetyMedical: 'Seguridad / Médico', security: 'Seguridad',
    facilities: 'Instalaciones', lostFound: 'Objetos perdidos', complianceRisk: 'Cumplimiento / Riesgo', other: 'Otro',
    low: 'Baja', medium: 'Media', high: 'Alta', critical: 'Crítica', detailsOptional: 'Detalles, opcional',
    actionOptional: 'Acción realizada, opcional', addPhoto: 'Agregar foto', choosePhoto: 'Elige cómo adjuntar la foto del incidente.',
    camera: 'Tomar foto', library: 'Elegir de la galería', permissionNeeded: 'Permiso necesario',
    photoPermission: 'Permite el acceso a fotos para adjuntar imágenes.', cameraPermission: 'Permite el acceso a la cámara para tomar fotos.',
    photoLimit: 'Límite de fotos alcanzado', photoLimitMessage: 'Puedes agregar hasta {{count}} fotos.',
    couldNotAddPhoto: 'No se pudo agregar la foto', couldNotReport: 'No se pudo reportar el problema', submit: 'Enviar problema',
    whatHappened: '¿Qué pasó?', photos: 'Fotos', uploading: 'Subiendo fotos...', sending: 'Enviando...',
    sendReport: 'Enviar reporte', issueReported: 'Problema reportado', cameraChoice: 'Cámara', libraryChoice: 'Galería de fotos',
    brokenItem: 'Artículo roto', missingItem: 'Artículo faltante', needsRepair: 'Necesita reparación', safetyConcern: 'Riesgo de seguridad',
    instructions: 'Elige el tipo de artículo, el artículo y el problema de esta habitación.', selectItemType: 'Seleccionar tipo de artículo',
    selectItem: 'Seleccionar artículo', selectItemFirst: 'Primero selecciona un artículo', selectItemTypeFirst: 'Primero selecciona el tipo',
    selectIssue: 'Seleccionar problema', selectCategory: 'Seleccionar categoría', selectSeverity: 'Seleccionar gravedad',
  },
  schedule: {
    title: 'Mi horario', thisWeek: 'Esta semana', today: 'Hoy', tomorrow: 'Mañana', off: 'Día libre', viewAll: 'Ver {{n}}', hours: '{{h}} horas',
    loading: 'Cargando turnos...', loadFailed: 'No se pudieron cargar los turnos', noShift: 'Sin turno',
    swap: 'Cambiar', swapShift: 'Cambiar turno', yourShift: 'Tu turno', targetDate: 'Fecha deseada', swapWith: 'Cambiar con',
    noStaff: 'No se encontró personal disponible', availableStaff: 'Personal disponible para este horario', submitSwap: 'Solicitar cambio',
    submitting: 'Enviando...', day: 'Día', week: 'Semana', month: 'Mes', chooseDate: 'Elegir fecha',
  },
};

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources: { en: { translation: en }, es: { translation: es } },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
});

export async function loadAppLanguage() {
  const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
  const deviceLanguage = getLocales()[0]?.languageCode;
  const language: AppLanguage = stored === 'es' || stored === 'en'
    ? stored
    : deviceLanguage === 'es' ? 'es' : 'en';
  await i18n.changeLanguage(language);
  return language;
}

export async function changeAppLanguage(language: AppLanguage) {
  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  await i18n.changeLanguage(language);
}

export function appLanguage(): AppLanguage {
  return i18n.resolvedLanguage?.startsWith('es') ? 'es' : 'en';
}

export default i18n;
