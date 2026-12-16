import { BottomNavbar, Footer, Navbar, NProgress, RouteScrollTop } from "@/components";

export default function PortfolioLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <RouteScrollTop />
      <NProgress />
      <Navbar />
      <main id="top">{children}</main>
      <Footer />
      <BottomNavbar />
    </>
  );
}
