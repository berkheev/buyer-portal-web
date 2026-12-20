import Link from "next/link";
import { AppFooter, AppHeader, AppMain } from "@/components/layout/AppChrome";
import { API_URL } from "@/lib/config";

export default function NotFound() {
  return (
    <>
      <AppHeader />
      <AppMain>
        <section className="max-w-xl rounded-lg border border-line bg-sheet px-6 py-7">
          <h1 className="text-2xl font-semibold">Такой страницы нет</h1>
          <p className="mt-2 leading-relaxed">
            Возможно, ссылка устарела или в ней опечатка. Заявка открывается с главной страницы кабинета.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-11 items-center rounded-md bg-pipe px-4 font-medium text-white hover:bg-pipe-deep"
          >
            Открыть заявку
          </Link>
        </section>
      </AppMain>
      <AppFooter demo={API_URL === null} />
    </>
  );
}
