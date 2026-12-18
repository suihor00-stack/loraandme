import Checkout from "./orders/Checkout";
import { orderPreview } from "./orders/common";
import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import Home from '@/pages/home';
import ProductPage from '@/pages/product-page';
import ShopPage from '@/pages/shop';
import GiftGuide from '@/pages/gift-guide';
import FooterPage from '@/pages/footer-page';
import FaqPage from '@/pages/faq';
import OurStoryPage from '@/pages/our-story';
import PolicyPage from '@/pages/policy-page';
import { footerPages } from '@/data/footer-pages';
import { BagProvider } from '@/hooks/use-bag';
import { FaqDrawerProvider } from '@/hooks/use-faq-drawer';
import { FaqDrawer } from '@/components/faq-drawer';
import { CareGuideDrawerProvider } from '@/hooks/use-care-guide-drawer';
import { CareGuideDrawer } from '@/components/care-guide-drawer';
import { PolicyDrawerProvider } from '@/hooks/use-policy-drawer';
import { PolicyDrawer } from '@/components/policy-drawer';
import {
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';

const queryClient = new QueryClient();

function Router() {
  return (
    // Keep a shared shell (sidebar, navbar) outside the boundary so it
    // survives a page crash.
    <RoutedErrorBoundary>
      <Switch>
        {orderPreview && <Route path="/checkout" component={Checkout} />}
        <Route path="/" component={Home} />
        <Route path="/shop" component={ShopPage} />
        <Route path="/gift-guide" component={GiftGuide} />
        <Route path="/products/:id" component={ProductPage} />
        <Route path="/our-story" component={OurStoryPage} />
        <Route path="/faq" component={FaqPage} />
        <Route path="/shipping-delivery">
          <PolicyPage kind="shipping" />
        </Route>
        <Route path="/returns-exchanges">
          <PolicyPage kind="returns" />
        </Route>
        {Object.keys(footerPages)
          .filter(
            (slug) =>
              slug !== 'shipping-delivery' && slug !== 'returns-exchanges',
          )
          .map((slug) => (
            <Route key={slug} path={`/${slug}`}>
              <FooterPage slug={slug} />
            </Route>
          ))}
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BagProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <FaqDrawerProvider>
              <CareGuideDrawerProvider>
                <PolicyDrawerProvider>
                  <Router />
                  <FaqDrawer />
                  <CareGuideDrawer />
                  <PolicyDrawer />
                </PolicyDrawerProvider>
              </CareGuideDrawerProvider>
            </FaqDrawerProvider>
          </WouterRouter>
          <Toaster />
        </BagProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
