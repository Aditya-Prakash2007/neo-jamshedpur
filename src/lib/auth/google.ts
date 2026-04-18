import { OAuth2Client } from 'google-auth-library';

const getClient = () =>
  new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID!,
    process.env.GOOGLE_CLIENT_SECRET!,
    process.env.GOOGLE_REDIRECT_URI!
  );

export function getGoogleOAuthURL(): string {
  const client = getClient();
  return client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
    ],
    prompt: 'consent',
  });
}

export async function exchangeGoogleCode(code: string) {
  const client = getClient();
  const { tokens } = await client.getToken(code);
  return tokens;
}

export async function getGoogleUserInfo(accessToken: string): Promise<{
  id: string;
  email: string;
  name: string;
  picture: string;
  verified_email: boolean;
}> {
  const client = getClient();
  client.setCredentials({ access_token: accessToken });
  const { data } = await client.request<{
    id: string;
    email: string;
    name: string;
    picture: string;
    verified_email: boolean;
  }>({ url: 'https://www.googleapis.com/oauth2/v2/userinfo' });
  return data;
}
