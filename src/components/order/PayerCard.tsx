import type { Payer } from "@/lib/order-schema";

/** Реквизиты плательщика: на кого выставлен счёт, чтобы сверить их перед оплатой. */
export function PayerCard({ payer }: { payer: Payer }) {
  return (
    <section aria-labelledby="payer-title" className="card p-5 sm:p-6">
      <h2 id="payer-title" className="text-[1.0625rem] font-extrabold">
        Плательщик
      </h2>
      <p className="product-name mt-2 text-[0.9375rem] font-bold leading-snug">{payer.name}</p>

      <dl className="mt-1.5 text-sm leading-relaxed text-body">
        <div>
          <dt className="sr-only">ИНН и КПП</dt>
          <dd className="tabular">
            ИНН {payer.inn}
            {payer.kpp && <>, КПП {payer.kpp}</>}
          </dd>
        </div>
        <div>
          <dt className="sr-only">Адрес</dt>
          <dd className="product-name">{payer.address}</dd>
        </div>
        <div>
          <dt className="sr-only">Почта</dt>
          <dd className="product-name">{payer.email}</dd>
        </div>
      </dl>

      {payer.isFictional && payer.note && <p className="mt-2 text-xs leading-relaxed text-muted">{payer.note}</p>}
    </section>
  );
}
