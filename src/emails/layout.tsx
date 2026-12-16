import type { ReactNode } from "react";
import { Html, Head, Body, Container, Section, Text, Hr, Img, Preview } from "@react-email/components";

// PNG com fundo: Gmail e Outlook não exibem SVG
const LOGO_URL = "https://intranet-essenza.vercel.app/assets/logo-email.png";

/** Moldura dos e-mails, igual à de supabase/templates. */
export function EmailLayout({ title, preview, children, footer }: { title: string; preview?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <Html lang="pt-BR">
      <Head><meta name="color-scheme" content="light" /></Head>
      <Preview>{preview ?? title}</Preview>
      <Body style={{ margin: 0, padding: 0, backgroundColor: "#faf9f7", fontFamily: "Comfortaa,'Segoe UI',Helvetica,Arial,sans-serif" }}>
        <Container style={{ maxWidth: 552, padding: "32px 16px" }}>
          <Section style={{ backgroundColor: "#ffffff", border: "1px solid #ebe8e3", borderRadius: 16, overflow: "hidden" }}>
            <Section style={{ backgroundColor: "#f0e8d6", padding: "28px 24px" }}>
              <Img src={LOGO_URL} width="180" alt="Empório Essenza Serra Gaúcha" style={{ width: 180, height: "auto", margin: "0 auto" }} />
            </Section>
            <Section style={{ padding: "36px 32px 32px" }}>
              <Text style={{ margin: "0 0 12px", fontSize: 22, lineHeight: "30px", fontWeight: 700, color: "#18160f" }}>{title}</Text>
              {children}
            </Section>
          </Section>
          <Text style={{ margin: "20px 0 0", fontSize: 12, lineHeight: "19px", color: "#7a746c", textAlign: "center" }}>
            Empório Essenza Serra Gaúcha<br />E-mail automático do Hub Empório Essenza
          </Text>
          {footer}
        </Container>
      </Body>
    </Html>
  );
}

export function Divider() {
  return <Hr style={{ borderColor: "#ebe8e3", margin: "20px 0" }} />;
}
