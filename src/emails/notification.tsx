import { Button, Link, Section, Text } from "@react-email/components";
import { EmailLayout } from "./layout";

interface NotificationEmailProps {
  title: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footnote?: string;
  prefsUrl?: string;
}

NotificationEmail.PreviewProps = {
  title: "Novo conteúdo disponível",
  body: "Um novo material foi publicado em Fotos.\nAcesse o Hub para conferir.",
  ctaLabel: "Ver conteúdo",
  ctaUrl: "https://intranet-essenza.vercel.app/pagina/biblioteca",
  prefsUrl: "https://intranet-essenza.vercel.app/perfil#notificacoes",
} satisfies NotificationEmailProps;

const small = { margin: "8px 0 0", fontSize: 12, lineHeight: "19px", color: "#7a746c", textAlign: "center" } as const;

export function NotificationEmail({ title, body, ctaLabel, ctaUrl, footnote, prefsUrl }: NotificationEmailProps) {
  return (
    <EmailLayout
      title={title}
      preview={body.split("\n")[0]}
      footer={
        <>
          {footnote && <Text style={small}>{footnote}</Text>}
          {prefsUrl && (
            <Text style={small}>
              <Link href={prefsUrl} style={{ color: "#7a746c", textDecoration: "underline" }}>
                Gerenciar notificações por e-mail
              </Link>
            </Text>
          )}
        </>
      }
    >
      {body.split("\n").map((line, i) => (
        <Text key={i} style={{ margin: "0 0 4px", fontSize: 15, lineHeight: "25px", color: "#64605a" }}>
          {line || " "}
        </Text>
      ))}
      {ctaLabel && ctaUrl && (
        <Section style={{ textAlign: "center", marginTop: 28 }}>
          <Button
            href={ctaUrl}
            style={{ backgroundColor: "#5a5735", borderRadius: 12, padding: "14px 36px", fontSize: 15, lineHeight: "20px", fontWeight: 700, color: "#ffffff" }}
          >
            {ctaLabel}
          </Button>
        </Section>
      )}
    </EmailLayout>
  );
}

export default NotificationEmail;
