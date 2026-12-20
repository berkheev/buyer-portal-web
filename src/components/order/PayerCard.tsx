import type { Payer } from "@/lib/order-schema";

/**
 * Реквизиты плательщика: на кого выставлен счёт, чтобы сверить его перед оплатой.
 * На широком экране — в шапке заявки, как в шапке счёта; на телефоне — карточкой в конце страницы.
 */
export function PayerCard({ payer }: { payer: Payer }) {
  return (
    <section
      aria-labelledby="payer-title"
      className="rounded-lg border border-line bg-sheet px-5 py-5 sm:px-6 lg:border-0 lg:bg-transparent lg:p-0"
    >
      <h2 id="payer-title" className="text-sm font-medium text-muted">
        Плательщик
      </h2>
      <p className="product-name mt-0.5 text-lg font-semibold leading-snug">{payer.name}</p>

      <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-[0.9375rem] leading-snug">
        <dt className="text-muted">ИНН</dt>
        <dd className="tabular">
          {payer.inn}
          {payer.kpp && (
            <>
              <span className="text-muted">, КПП </span>
              {payer.kpp}
            </>
          )}
        </dd>
        <dt className="text-muted">Адрес</dt>
        <dd className="product-name">{payer.address}</dd>
        <dt className="text-muted">Почта</dt>
        <dd className="product-name">{payer.email}</dd>
      </dl>

      {payer.isFictional && payer.note && <p className="mt-2 text-xs leading-relaxed text-muted">{payer.note}</p>}
    </section>
  );
}
