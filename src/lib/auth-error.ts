const NEW_LINK = "Digite seu e-mail e clique em \"Esqueceu a senha?\" para receber um link novo.";
const OTHER_BROWSER = `Este link não pôde ser confirmado neste navegador. ${NEW_LINK}`;

const MESSAGES: Record<string, string> = {
  invalid_credentials: "E-mail ou senha incorretos.",
  email_not_confirmed: "Seu convite ainda não foi aceito. Abra o link do e-mail de convite para criar sua senha.",
  over_request_rate_limit: "Muitos acessos ao mesmo tempo. Aguarde alguns minutos e tente novamente.",
  over_email_send_rate_limit: "Limite de envio de e-mails atingido. Aguarde e tente novamente mais tarde.",
  otp_expired: `Este link expirou ou já foi usado. ${NEW_LINK}`,
  flow_state_expired: `Este link expirou. ${NEW_LINK}`,
  flow_state_not_found: OTHER_BROWSER,
  bad_code_verifier: OTHER_BROWSER,
  pkce_code_verifier_not_found: OTHER_BROWSER,
  link_invalid: `Este link é inválido ou está incompleto. ${NEW_LINK}`,
  email_exists: "Este e-mail já está cadastrado.",
  user_already_exists: "Este e-mail já está cadastrado.",
  email_address_invalid: "Este endereço de e-mail não é aceito. Confira se está correto.",
  same_password: "A nova senha precisa ser diferente da atual.",
  weak_password: "Senha muito fraca. Use uma senha mais longa, com letras e números.",
};

/** Motivo do erro do Supabase Auth em português; `fallback` quando o código não é conhecido. */
export function authErrorMessage(error: { code?: string; message?: string }, fallback: string): string {
  // O mesmo código cobre o limite do projeto e o intervalo mínimo por pessoa, que traz os segundos na mensagem
  const seconds = error.code === "over_email_send_rate_limit" && error.message?.match(/after (\d+) seconds?/)?.[1];
  if (seconds) return `Já enviamos um e-mail agora há pouco. Confira também o spam ou aguarde ${seconds} segundos para pedir outro.`;
  return (error.code && Object.hasOwn(MESSAGES, error.code) && MESSAGES[error.code]) || fallback;
}
