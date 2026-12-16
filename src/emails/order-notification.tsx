import { Text } from "@react-email/components";
import { Divider, EmailLayout } from "./layout";

interface OrderItem {
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface OrderEmailProps {
  franchiseName: string;
  orderId: string;
  items: OrderItem[];
  total: number;
  notes?: string;
  createdAt: string;
  createdBy: string;
}

OrderNotificationEmail.PreviewProps = {
  franchiseName: "Essenza Canela",
  orderId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  items: [
    { productName: "Difusor Bamboo 250ml", quantity: 12, unitPrice: 45.90, subtotal: 550.80 },
    { productName: "Vela Aromática Vanilla", quantity: 6, unitPrice: 38.50, subtotal: 231.00 },
    { productName: "Sachê Lavanda", quantity: 24, unitPrice: 12.90, subtotal: 309.60 },
  ],
  total: 1091.40,
  notes: "Entregar até sexta-feira. Preferência por envio via transportadora.",
  createdAt: new Date().toISOString(),
  createdBy: "Ana Paula Fávero",
} satisfies OrderEmailProps;

const brl = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const line = { margin: "0 0 4px", fontSize: 14, lineHeight: "23px", color: "#64605a" } as const;
const strong = { color: "#18160f" } as const;
const th = { padding: "8px 0 8px 8px", fontSize: 12, color: "#7a746c", textAlign: "right", borderBottom: "1px solid #ebe8e3" } as const;
const td = { padding: "10px 0 10px 8px", fontSize: 13, color: "#64605a", textAlign: "right", borderBottom: "1px solid #f3f1ee" } as const;
const first = { textAlign: "left", paddingLeft: 0 } as const;

export function OrderNotificationEmail({ franchiseName, orderId, items, total, notes, createdAt, createdBy }: OrderEmailProps) {
  // O servidor roda em UTC
  const date = new Date(createdAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

  return (
    <EmailLayout title="Novo pedido recebido" preview={`${franchiseName} · ${brl(total)}`}>
      <Text style={line}><strong style={strong}>Franquia:</strong> {franchiseName}</Text>
      <Text style={line}><strong style={strong}>Pedido:</strong> #{orderId.slice(0, 8)}</Text>
      <Text style={line}><strong style={strong}>Solicitado por:</strong> {createdBy}</Text>
      <Text style={line}><strong style={strong}>Data:</strong> {date}</Text>

      <Divider />

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ ...th, ...first }}>Produto</th>
            <th style={th}>Qtd</th>
            <th style={th}>Unit.</th>
            <th style={th}>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i}>
              <td style={{ ...td, ...first, color: "#18160f" }}>{item.productName}</td>
              <td style={td}>{item.quantity}</td>
              <td style={{ ...td, whiteSpace: "nowrap" }}>{brl(item.unitPrice)}</td>
              <td style={{ ...td, whiteSpace: "nowrap", color: "#18160f", fontWeight: 600 }}>{brl(item.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Text style={{ margin: "16px 0 0", fontSize: 18, fontWeight: 700, color: "#18160f", textAlign: "right" }}>
        Total: {brl(total)}
      </Text>

      {notes && (
        <>
          <Divider />
          <Text style={line}><strong style={strong}>Observações:</strong> {notes}</Text>
        </>
      )}
    </EmailLayout>
  );
}

export default OrderNotificationEmail;
