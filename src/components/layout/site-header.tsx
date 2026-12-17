import { ClipboardList, LogOut, Package, Receipt, Search, ShoppingCart, Store, Wallet } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { logout } from "@/features/auth/actions";
import { getUser } from "@/features/auth/current-user";
import { getCartSummary } from "@/features/cart/cart";
import { naira } from "@/lib/money";
import type { User } from "@/lib/types";

export async function SiteHeader() {
  const user = await getUser();
  const isAdmin = user?.role === "admin";
  return (
    <header className="sticky top-0 z-10 bg-brand text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-3 py-2">
        <Link href={isAdmin ? "/admin" : "/"} className="mr-auto flex items-center gap-2 text-base font-bold sm:mr-2">
          <Store size={20} aria-hidden /> Campus Store
        </Link>
        {!isAdmin && <SearchBox />}
        <nav aria-label="Main" className="flex items-center sm:ml-auto">
          {isAdmin ? <AdminLinks /> : <CustomerLinks user={user} />}
          {user ? <LogoutButton /> : <Link href="/login" className="nav-link">Log in</Link>}
        </nav>
      </div>
    </header>
  );
}

function SearchBox() {
  return (
    <Form action="/" role="search" className="relative order-last w-full sm:order-none sm:w-auto sm:flex-1">
      <Search size={16} className="absolute top-2.5 left-2.5 text-muted" aria-hidden />
      <input
        name="q"
        type="search"
        placeholder="Search products"
        aria-label="Search products"
        maxLength={60}
        className="h-9 w-full max-w-xl rounded-md bg-white pr-2 pl-8 text-base text-ink placeholder:text-muted sm:text-sm"
      />
    </Form>
  );
}

function AdminLinks() {
  return (
    <>
      <Link href="/admin" className="nav-link"><Package size={17} aria-hidden /> Products</Link>
      <Link href="/admin/orders" className="nav-link"><ClipboardList size={17} aria-hidden /> Orders</Link>
    </>
  );
}

async function CustomerLinks({ user }: { user: User | null }) {
  const { units } = await getCartSummary();
  return (
    <>
      {user && (
        <>
          <span className="tabular flex items-center gap-1.5 px-2 font-semibold" title="Wallet balance">
            <Wallet size={17} aria-hidden /> {naira(user.balance_kobo)}
          </span>
          <Link href="/orders" className="nav-link" aria-label="Your orders">
            <Receipt size={17} aria-hidden /> <span className="hidden md:inline">Orders</span>
          </Link>
        </>
      )}
      <Link href="/cart" className="nav-link" aria-label={`Cart, ${units} items`}>
        <ShoppingCart size={17} aria-hidden /> <span className="hidden md:inline">Cart</span>
        {units > 0 && <span className="tabular rounded-full bg-white px-1.5 text-xs font-bold text-brand">{units}</span>}
      </Link>
    </>
  );
}

function LogoutButton() {
  return (
    <form action={logout}>
      <button className="nav-link" aria-label="Log out" title="Log out"><LogOut size={17} aria-hidden /></button>
    </form>
  );
}
