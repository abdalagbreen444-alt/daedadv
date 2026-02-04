import twilio from 'twilio';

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
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=twilio',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.account_sid || !connectionSettings.settings.api_key || !connectionSettings.settings.api_key_secret)) {
    throw new Error('Twilio not connected');
  }
  return {
    accountSid: connectionSettings.settings.account_sid,
    apiKey: connectionSettings.settings.api_key,
    apiKeySecret: connectionSettings.settings.api_key_secret,
    phoneNumber: connectionSettings.settings.phone_number
  };
}

export async function getTwilioClient() {
  const { accountSid, apiKey, apiKeySecret } = await getCredentials();
  return twilio(apiKey, apiKeySecret, {
    accountSid: accountSid
  });
}

export async function getTwilioFromPhoneNumber() {
  const { phoneNumber } = await getCredentials();
  return phoneNumber;
}

export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Format phone number to international format for Israeli numbers
export function formatIsraeliPhone(phone: string): string {
  // Remove all spaces, dashes, and parentheses
  let cleaned = phone.replace(/[\s\-\(\)]/g, '');
  
  // If already in full international format (+972...)
  if (cleaned.startsWith('+972')) {
    return cleaned;
  }
  
  // If in international format without + (972...)
  if (cleaned.startsWith('972')) {
    return '+' + cleaned;
  }
  
  // If local Israeli format starting with 0 (05XXXXXXXX)
  if (cleaned.startsWith('0')) {
    // Remove leading 0 and add +972
    return '+972' + cleaned.substring(1);
  }
  
  // If just the number without prefix (5XXXXXXXX)
  if (cleaned.length === 9 && cleaned.startsWith('5')) {
    return '+972' + cleaned;
  }
  
  // Default: add + if not present
  return cleaned.startsWith('+') ? cleaned : '+' + cleaned;
}

export async function sendVerificationSMS(toPhone: string, code: string): Promise<boolean> {
  try {
    const client = await getTwilioClient();
    const fromPhone = await getTwilioFromPhoneNumber();
    
    // Format to international Israeli format
    const formattedPhone = formatIsraeliPhone(toPhone);
    
    console.log(`Sending SMS to: ${formattedPhone} from: ${fromPhone}`);
    
    const message = await client.messages.create({
      body: `رمز التحقق الخاص بك هو: ${code} - مكتب المحامي داعد محاجنه`,
      from: fromPhone,
      to: formattedPhone
    });
    
    console.log(`SMS sent successfully. SID: ${message.sid}, Status: ${message.status}`);
    return true;
  } catch (error: any) {
    console.error('Error sending SMS:', error?.message || error);
    if (error?.code) {
      console.error('Twilio error code:', error.code);
    }
    return false;
  }
}

export async function sendVerificationWhatsApp(toPhone: string, code: string): Promise<boolean> {
  try {
    const client = await getTwilioClient();
    
    // Format to international Israeli format
    const formattedPhone = formatIsraeliPhone(toPhone);
    
    // WhatsApp numbers must be prefixed with "whatsapp:"
    // Using Twilio's WhatsApp sandbox number for testing
    // For production, you need to register your WhatsApp Business number
    const whatsappFrom = 'whatsapp:+14155238886'; // Twilio sandbox number
    const whatsappTo = `whatsapp:${formattedPhone}`;
    
    console.log(`Sending WhatsApp to: ${whatsappTo} from: ${whatsappFrom}`);
    
    const message = await client.messages.create({
      body: `رمز التحقق الخاص بك هو: ${code}\n\nمكتب المحامي داعد محاجنه\nYour verification code is: ${code}`,
      from: whatsappFrom,
      to: whatsappTo
    });
    
    console.log(`WhatsApp sent successfully. SID: ${message.sid}, Status: ${message.status}`);
    return true;
  } catch (error: any) {
    console.error('Error sending WhatsApp:', error?.message || error);
    if (error?.code) {
      console.error('Twilio error code:', error.code);
    }
    return false;
  }
}
