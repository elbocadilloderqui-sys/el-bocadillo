import { parseBold } from "@/lib/order/message";

/** La comanda tal cual llegó por WhatsApp, impresa en papel térmico. */
export function PaperTicket({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <figure aria-label="Comanda enviada por WhatsApp" className="paper font-ticket text-[12px] leading-[1.6] [font-stretch:88%]">
      <div className="px-5 pt-7 pb-8">
        {blocks.map((block, i) => (
          <div key={i} className="border-b border-dashed border-paper-ink/35 py-3 first:pt-0 last:border-0 last:pb-0">
            {block.split("\n").map((line, j) => (
              <p key={j} className="break-words whitespace-pre-wrap">
                {parseBold(line).map((part, k) =>
                  part.bold ? (
                    <strong key={k} className="font-bold">
                      {part.text}
                    </strong>
                  ) : (
                    <span key={k}>{part.text}</span>
                  ),
                )}
              </p>
            ))}
          </div>
        ))}
      </div>
    </figure>
  );
}
