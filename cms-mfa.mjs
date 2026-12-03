// Firebase mantiene los secretos y la validación. Este módulo no persiste códigos,
// contraseñas, resolutores ni claves de inscripción en almacenamiento del navegador.
const SDK_URL = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
export async function createCmsMfa(auth, suppliedSdk) {
  const sdk = suppliedSdk || await import(SDK_URL);
  let resolver = null, hint = null, secret = null, enrollmentUid = null, busy = false;
  const codeValue = value => {
    const code = String(value || '').trim();
    if (!/^\d{6}$/.test(code)) throw Object.assign(new Error('Código inválido'), {code:'cms/invalid-code'});
    return code;
  };
  return {
    start(error) {
      resolver = null; hint = null;
      if (error?.code !== 'auth/multi-factor-auth-required') throw error;
      const next = sdk.getMultiFactorResolver(auth, error);
      const supported = next.hints.find(item => item.factorId === sdk.TotpMultiFactorGenerator.FACTOR_ID);
      if (!supported) throw Object.assign(new Error('Factor no compatible'), {code:'cms/unsupported-factor'});
      resolver = next; hint = supported;
    },
    async verify(value) {
      if (busy) throw Object.assign(new Error('En curso'), {code:'cms/busy'});
      const code = codeValue(value);
      if (!resolver || !hint) throw Object.assign(new Error('Reinicia el acceso'), {code:'cms/no-challenge'});
      busy = true;
      try {
        const result = await resolver.resolveSignIn(sdk.TotpMultiFactorGenerator.assertionForSignIn(hint.uid, code));
        resolver = null; hint = null;
        return result;
      } finally { busy = false; }
    },
    async prepareEnrollment(password) {
      if (busy) throw Object.assign(new Error('En curso'), {code:'cms/busy'});
      secret = null; enrollmentUid = null;
      const user = auth.currentUser;
      if (!user) throw Object.assign(new Error('Inicia sesión'), {code:'cms/no-user'});
      if (!user.emailVerified) throw Object.assign(new Error('Verifica tu correo'), {code:'auth/unverified-email'});
      if (sdk.multiFactor(user).enrolledFactors.some(f => f.factorId === sdk.TotpMultiFactorGenerator.FACTOR_ID)) {
        throw Object.assign(new Error('Ya inscrito'), {code:'cms/already-enrolled'});
      }
      busy = true;
      try {
        await sdk.reauthenticateWithCredential(user, sdk.EmailAuthProvider.credential(user.email, password));
        if (auth.currentUser?.uid !== user.uid) throw Object.assign(new Error('Cambió la sesión'), {code:'cms/no-user'});
        const session = await sdk.multiFactor(user).getSession();
        const generated = await sdk.TotpMultiFactorGenerator.generateSecret(session);
        if (auth.currentUser?.uid !== user.uid) throw Object.assign(new Error('Cambió la sesión'), {code:'cms/no-user'});
        secret = generated; enrollmentUid = user.uid;
        return generated.secretKey;
      } finally { busy = false; }
    },
    async finishEnrollment(value) {
      if (busy) throw Object.assign(new Error('En curso'), {code:'cms/busy'});
      const code = codeValue(value), user = auth.currentUser;
      if (!secret || !user || user.uid !== enrollmentUid) throw Object.assign(new Error('Reinicia la inscripción'), {code:'cms/no-enrollment'});
      busy = true;
      try {
        await sdk.multiFactor(user).enroll(sdk.TotpMultiFactorGenerator.assertionForEnrollment(secret, code), 'Autenticador CMS');
        secret = null; enrollmentUid = null;
      } finally { busy = false; }
    },
    cancel() { if (!busy) { resolver = null; hint = null; secret = null; enrollmentUid = null; } }
  };
}

export function cmsMfaError(error) {
  switch (error?.code) {
    case 'cms/invalid-code': return 'Escribe los seis dígitos de tu autenticador.';
    case 'auth/invalid-verification-code': return 'El código no es válido. Prueba con el código actual de tu autenticador.';
    case 'auth/session-expired': case 'auth/invalid-multi-factor-session': case 'cms/no-challenge': return 'La verificación venció. Vuelve a iniciar sesión.';
    case 'cms/unsupported-factor': return 'Este acceso requiere otro método de verificación. Contacta a la administradora.';
    case 'auth/unverified-email': return 'Debes verificar tu correo antes de activar el autenticador.';
    case 'cms/already-enrolled': return 'Tu autenticador ya está vinculado.';
    case 'cms/no-user': case 'cms/no-enrollment': return 'Vuelve a iniciar sesión y repite la configuración.';
    case 'auth/requires-recent-login': return 'Confirma de nuevo tu contraseña para continuar.';
    case 'auth/too-many-requests': return 'Demasiados intentos. Espera unos minutos antes de volver a probar.';
    case 'auth/network-request-failed': return 'No pudimos conectar. Revisa tu conexión e inténtalo otra vez.';
    case 'auth/operation-not-allowed': case 'auth/unsupported-first-factor': return 'El autenticador todavía no está habilitado en Firebase. La configuración no se ha completado.';
    case 'auth/invalid-credential': case 'auth/wrong-password': return 'No se pudo verificar tu contraseña.';
    case 'cms/busy': return 'La verificación está en curso.';
    default: return 'No se pudo completar la verificación. Inténtalo de nuevo.';
  }
}
