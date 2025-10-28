import sgMail from '@sendgrid/mail';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=sendgrid',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key || !connectionSettings.settings.from_email)) {
    throw new Error('SendGrid not connected');
  }
  return {apiKey: connectionSettings.settings.api_key, email: connectionSettings.settings.from_email};
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
async function getUncachableSendGridClient() {
  const {apiKey, email} = await getCredentials();
  sgMail.setApiKey(apiKey);
  return {
    client: sgMail,
    fromEmail: email
  };
}

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(options: EmailOptions): Promise<void> {
  try {
    const { client, fromEmail } = await getUncachableSendGridClient();
    
    const msg = {
      to: options.to,
      from: fromEmail,
      subject: options.subject,
      html: options.html,
      text: options.text || options.html.replace(/<[^>]*>/g, ''),
    };

    await client.send(msg);
    console.log(`✓ Email sent to ${options.to}: ${options.subject}`);
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

// Confirmación de email al registrarse
export async function enviarConfirmacionEmail(
  email: string, 
  nombre: string, 
  token: string
): Promise<void> {
  const verifyUrl = `${process.env.REPLIT_DEV_DOMAIN || 'http://localhost:5000'}/verify-email/${token}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌤️ Bienvenido a iWeather</h1>
          </div>
          <div class="content">
            <h2>¡Hola ${nombre}!</h2>
            <p>Gracias por registrarte en iWeather. Estamos emocionados de tenerte con nosotros.</p>
            <p>Para completar tu registro y activar tu cuenta, por favor verifica tu dirección de correo electrónico haciendo click en el siguiente botón:</p>
            <div style="text-align: center;">
              <a href="${verifyUrl}" class="button">Verificar mi email</a>
            </div>
            <p>O copia y pega este enlace en tu navegador:</p>
            <p style="word-break: break-all; color: #3b82f6;">${verifyUrl}</p>
            <p><strong>Este enlace expirará en 24 horas.</strong></p>
            <p>Si no creaste esta cuenta, puedes ignorar este email.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} iWeather - Tu compañero meteorológico</p>
          </div>
        </div>
      </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: '🌤️ Verifica tu cuenta de iWeather',
    html,
  });
}

// Recuperación de contraseña
export async function enviarRecuperacionPassword(
  email: string,
  nombre: string,
  token: string
): Promise<void> {
  const resetUrl = `${process.env.REPLIT_DEV_DOMAIN || 'http://localhost:5000'}/reset-password/${token}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Recuperar Contraseña</h1>
          </div>
          <div class="content">
            <h2>Hola ${nombre},</h2>
            <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta de iWeather.</p>
            <p>Haz click en el siguiente botón para crear una nueva contraseña:</p>
            <div style="text-align: center;">
              <a href="${resetUrl}" class="button">Restablecer Contraseña</a>
            </div>
            <p>O copia y pega este enlace en tu navegador:</p>
            <p style="word-break: break-all; color: #3b82f6;">${resetUrl}</p>
            <div class="warning">
              <strong>⚠️ Importante:</strong>
              <ul>
                <li>Este enlace expirará en 1 hora</li>
                <li>Solo puedes usar este enlace una vez</li>
                <li>Si no solicitaste este cambio, ignora este email</li>
              </ul>
            </div>
            <p>Si no solicitaste restablecer tu contraseña, tu cuenta está segura y puedes ignorar este mensaje.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} iWeather - Tu compañero meteorológico</p>
          </div>
        </div>
      </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: '🔐 Restablecer tu contraseña de iWeather',
    html,
  });
}

// Alerta del clima
export async function enviarAlertaClima(
  email: string,
  nombre: string,
  ciudad: string,
  alerta: {
    evento: string;
    descripcion: string;
    severidad: string;
  }
): Promise<void> {
  const severidadEmoji = {
    minor: '💙',
    moderate: '💛',
    severe: '🧡',
    extreme: '❤️',
  }[alerta.severidad] || '⚠️';

  const severidadTexto = {
    minor: 'Menor',
    moderate: 'Moderada',
    severe: 'Severa',
    extreme: 'Extrema',
  }[alerta.severidad] || 'Desconocida';

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .alert-box { background: white; border-left: 4px solid #ef4444; padding: 20px; margin: 20px 0; border-radius: 5px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .severity { display: inline-block; background: #fee2e2; color: #991b1b; padding: 5px 15px; border-radius: 20px; font-weight: bold; margin: 10px 0; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ Alerta Meteorológica</h1>
          </div>
          <div class="content">
            <h2>Hola ${nombre},</h2>
            <p>Hay una alerta meteorológica activa para <strong>${ciudad}</strong>:</p>
            <div class="alert-box">
              <h3>${severidadEmoji} ${alerta.evento}</h3>
              <div class="severity">Severidad: ${severidadTexto}</div>
              <p>${alerta.descripcion}</p>
            </div>
            <p>Te recomendamos tomar las precauciones necesarias y mantenerte informado sobre la situación.</p>
            <div style="text-align: center;">
              <a href="${process.env.REPLIT_DEV_DOMAIN || 'http://localhost:5000'}" class="button">Ver Detalles en iWeather</a>
            </div>
            <p style="color: #666; font-size: 14px; margin-top: 30px;">
              <strong>Nota:</strong> Puedes desactivar estas notificaciones en la configuración de tu cuenta.
            </p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} iWeather - Tu compañero meteorológico</p>
          </div>
        </div>
      </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: `⚠️ Alerta Meteorológica en ${ciudad}: ${alerta.evento}`,
    html,
  });
}
