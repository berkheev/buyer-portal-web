import Link from "next/link";
import { AppFooter, AppMain } from "@/components/layout/AppChrome";
import { API_URL } from "@/lib/config";

export default function NotFound() {
  return (
    <>
      <AppMain>
        <section className="card max-w-xl px-6 py-7">
          <h1 className="text-2xl font-extrabold">Такой страницы нет</h1>
          <p className="mt-2 leading-relaxed text-body">
            Возможно, ссылка устарела или в ней опечатка. Заявка открывается с главной страницы кабинета.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-accent px-5 font-bold text-white hover:bg-accent-deep"
          >
            Открыть заявку
          </Link>
        </section>
      </AppMain>
      <AppFooter demo={API_URL === null} />
    </>
  );
}
