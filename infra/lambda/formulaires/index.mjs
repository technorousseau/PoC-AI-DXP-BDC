// Lambda « formulaires » : reçoit les soumissions (infolettre, demande), les valide,
// les enregistre dans DynamoDB et envoie un courriel de remerciement (SES) dans la
// langue du visiteur. Le relais vers HubSpot sera ajouté à l'étape 4 du plan.
import { DynamoDBClient, PutItemCommand } from '@aws-sdk/client-dynamodb';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { randomUUID } from 'node:crypto';

const ddb = new DynamoDBClient({});
const ses = new SESv2Client({});
const TABLE = process.env.TABLE;
const EXPEDITEUR = process.env.EXPEDITEUR;
const TYPES = new Set(['infolettre', 'demande']);
const COURRIEL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MERCI = {
  fr: { sujet: 'Merci de votre intérêt pour BDC', corps: 'Bonjour,\n\nNous avons bien reçu votre demande. Une personne de notre équipe communiquera avec vous sous peu.\n\nL’équipe BDC (prototype)' },
  en: { sujet: 'Thank you for your interest in BDC', corps: 'Hello,\n\nWe have received your request. A member of our team will contact you shortly.\n\nThe BDC team (prototype)' },
};

function reponse(code, corps) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(corps) };
}

function lireCorps(event) {
  const brut = event.isBase64Encoded ? Buffer.from(event.body ?? '', 'base64').toString() : event.body ?? '';
  const type = event.headers?.['content-type'] ?? '';
  if (type.includes('application/json')) return JSON.parse(brut || '{}');
  return Object.fromEntries(new URLSearchParams(brut));
}

export async function handler(event) {
  const type = event.pathParameters?.type;
  if (!TYPES.has(type)) return reponse(404, { erreur: 'formulaire inconnu' });

  let donnees;
  try { donnees = lireCorps(event); } catch { return reponse(400, { erreur: 'corps invalide' }); }
  const courriel = String(donnees.courriel ?? '').trim().toLowerCase();
  const langue = donnees.langue === 'en' ? 'en' : 'fr';
  if (!COURRIEL.test(courriel) || courriel.length > 254) return reponse(400, { erreur: 'courriel invalide' });

  const id = randomUUID();
  await ddb.send(new PutItemCommand({
    TableName: TABLE,
    Item: {
      pk: { S: `${type}#${id}` },
      type: { S: type },
      courriel: { S: courriel },
      langue: { S: langue },
      centre: { S: String(donnees.centre ?? 'national').slice(0, 64) },
      page: { S: String(donnees.page ?? '').slice(0, 512) },
      recuLe: { S: new Date().toISOString() },
    },
  }));

  if (EXPEDITEUR) {
    const m = MERCI[langue];
    await ses.send(new SendEmailCommand({
      FromEmailAddress: EXPEDITEUR,
      Destination: { ToAddresses: [courriel] },
      Content: { Simple: { Subject: { Data: m.sujet }, Body: { Text: { Data: m.corps } } } },
    })).catch((e) => console.error('SES', e.name)); // ne bloque pas la soumission
  }

  // Formulaire HTML classique : retour vers la page d'origine avec confirmation.
  if (!String(event.headers?.['content-type'] ?? '').includes('application/json')) {
    const retour = String(donnees.page || (langue === 'fr' ? '/fr/a-propos/' : '/en/about/'));
    return { statusCode: 303, headers: { location: retour.startsWith('/') ? `${retour}?merci=1` : '/' } };
  }
  return reponse(201, { id });
}
