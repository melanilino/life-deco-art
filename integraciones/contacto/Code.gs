// Receptor de Contacto Web LDA. No se registran los datos enviados.
// Límites técnicos: 50 envíos/día, 10 cada 10 min y 5 por correo/hora.
// Repetir el mismo mensaje durante 5 min no vuelve a enviarlo.
function contactJson_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function contactHash_(value) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value)
    .map(function (byte) { return ('0' + ((byte + 256) % 256).toString(16)).slice(-2); }).join('');
}

function doPost(e) {
  var raw = e && e.postData && e.postData.contents;
  if (typeof raw !== 'string' || raw.length > 65536) return contactJson_({ result: 'error', reason: 'invalid' });
  var input;
  try { input = JSON.parse(raw); } catch (_) { return contactJson_({ result: 'error', reason: 'invalid' }); }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return contactJson_({ result: 'error', reason: 'invalid' });
  var limits = { name: 200, email: 254, type: 200, message: 10000 }, data = {};
  for (var field in limits) {
    if (typeof input[field] !== 'string' || input[field].length > limits[field]) return contactJson_({ result: 'error', reason: 'invalid' });
    data[field] = input[field].trim();
  }
  if (!data.name || !data.message || !/^[^\s@<>,;:"\\()[\]]+@[^\s@<>,;:"\\()[\]]+\.[^\s@<>,;:"\\()[\]]+$/.test(data.email)) {
    return contactJson_({ result: 'error', reason: 'invalid' });
  }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) return contactJson_({ result: 'error', reason: 'busy' });
  try {
    var cache = CacheService.getScriptCache(), now = Date.now();
    var fingerprint = 'contact-duplicate-' + contactHash_(JSON.stringify(data));
    if (cache.get(fingerprint)) return contactJson_({ result: 'success', duplicate: true });
    var emailKey = 'contact-email-' + contactHash_(data.email.toLowerCase());
    var emailRate = JSON.parse(cache.get(emailKey) || 'null');
    if (!emailRate || emailRate.until <= now) emailRate = { count: 0, until: now + 3600000 };
    var burst = JSON.parse(cache.get('contact-burst') || 'null');
    if (!burst || burst.until <= now) burst = { count: 0, until: now + 600000 };
    var properties = PropertiesService.getScriptProperties();
    var day = Utilities.formatDate(new Date(now), 'America/Santo_Domingo', 'yyyy-MM-dd');
    var daily = JSON.parse(properties.getProperty('CONTACT_DAILY_LIMIT') || 'null');
    if (!daily || daily.day !== day) daily = { day: day, count: 0 };
    if (emailRate.count >= 5 || burst.count >= 10 || daily.count >= 50 || MailApp.getRemainingDailyQuota() < 1) {
      return contactJson_({ result: 'error', reason: 'rate' });
    }
    // Reservar el cupo antes de enviar. Un fallo no abre envíos ilimitados.
    emailRate.count++; burst.count++; daily.count++;
    cache.put(emailKey, JSON.stringify(emailRate), Math.max(1, Math.ceil((emailRate.until - now) / 1000)));
    cache.put('contact-burst', JSON.stringify(burst), Math.max(1, Math.ceil((burst.until - now) / 1000)));
    properties.setProperty('CONTACT_DAILY_LIMIT', JSON.stringify(daily));
    var cuerpo = 'Nombre: ' + data.name + '\n' +
      'Email: ' + data.email + '\n' +
      'Tipo de proyecto: ' + data.type + '\n\n' +
      'Mensaje:\n' + data.message;
    MailApp.sendEmail('hola@lifedecoart.com', 'Nuevo mensaje de contacto — Life Deco Art', cuerpo, { replyTo: data.email });
    cache.put(fingerprint, 'sent', 300);
    return contactJson_({ result: 'success' });
  } catch (_) {
    return contactJson_({ result: 'error', reason: 'delivery' });
  } finally {
    lock.releaseLock();
  }
}
